// Read only the metadata and Monthly Prices worksheet of the World Bank Pink Sheet.
// Spreadsheet formulas and links are never evaluated.
async function parseWorkbook(buffer, url) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const check = (ok, message = 'Invalid Pink Sheet workbook') => {
    if (!ok) throw new Error(message);
  };
  const size = bytes.byteLength;
  check(size >= 22 && size <= 8 * 1024 * 1024, 'Unexpected Pink Sheet file size');
  const data = new DataView(bytes.buffer, bytes.byteOffset, size);
  const u16 = i => data.getUint16(i, true);
  const u32 = i => data.getUint32(i, true);
  const decoder = new TextDecoder('utf-8', {fatal: true});

  // Bound compressed and expanded sizes independently. Reject split, ZIP64 and
  // encrypted archives. No entry is ever written to a filesystem.
  let end = size - 22;
  const floor = Math.max(0, end - 65535);
  while (end >= floor && (u32(end) !== 0x06054b50 || end + 22 + u16(end + 20) !== size)) end--;
  check(end >= floor && !u32(end + 4), 'Expected an XLSX workbook');
  const count = u16(end + 10), directory = u32(end + 16);
  check(count > 0 && count <= 512 && count === u16(end + 8) && directory + u32(end + 12) === end);
  const files = new Map();
  let pos = directory;
  for (let i = 0; i < count; i++) {
    check(pos + 46 <= end && u32(pos) === 0x02014b50);
    const len = u16(pos + 28), next = pos + 46 + len + u16(pos + 30) + u16(pos + 32);
    check(len > 0 && len <= 1024 && next <= end && !(u16(pos + 8) & 1) && !u16(pos + 34));
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + len));
    check(!files.has(name));
    files.set(name, pos);
    pos = next;
  }
  check(pos === end);
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let x = i;
    for (let n = 0; n < 8; n++) x = (x >>> 1) ^ ((x & 1) ? 0xedb88320 : 0);
    crcTable[i] = x;
  }
  async function xml(name, limit) {
    const entry = files.get(name);
    check(entry !== undefined, 'Missing workbook part ' + name);
    const header = u32(entry + 42), method = u16(entry + 10);
    const compressed = u32(entry + 20), length = u32(entry + 24);
    check(header + 30 <= directory && u32(header) === 0x04034b50);
    check(!(u16(header + 6) & 1) && method === u16(header + 8) && (method === 0 || method === 8));
    const localNameEnd = header + 30 + u16(header + 26);
    const start = localNameEnd + u16(header + 28);
    check(length > 0 && length <= limit && compressed > 0 && start + compressed <= directory);
    check(decoder.decode(bytes.subarray(header + 30, localNameEnd)) === name);
    const packed = bytes.subarray(start, start + compressed);
    let content = packed;
    if (method === 8) {
      const stream = new Response(packed).body.pipeThrough(new DecompressionStream('deflate-raw'));
      const reader = stream.getReader();
      content = new Uint8Array(length);
      let n = 0;
      for (;;) {
        const {value, done} = await reader.read();
        if (done) break;
        if (n + value.length > length) {
          await reader.cancel();
          throw new Error('Unexpected XLSX decompressed size');
        }
        content.set(value, n);
        n += value.length;
      }
      check(n === length);
    }
    check(content.length === length);
    let crc = -1;
    for (let i = 0; i < content.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ content[i]) & 255];
    check((~crc >>> 0) === u32(entry + 16), 'Corrupt workbook part ' + name);
    const text = decoder.decode(content);
    check(!/<!DOCTYPE|<!ENTITY/i.test(text));
    return text;
  }

  // Resolve the sheet by name, since the first worksheet can be hidden.
  const book = await xml('xl/workbook.xml', 262144);
  const rels = await xml('xl/_rels/workbook.xml.rels', 262144);
  const sheet = (book.match(/<sheet\b[^>]*>/g) || []).find(tag => tag.includes('name="Monthly Prices"'));
  const id = /\br:id="(rId\d+)"/.exec(sheet || '')?.[1];
  check(id, 'Missing Monthly Prices worksheet');
  const rel = (rels.match(/<Relationship\b[^>]*>/g) || []).find(tag => tag.includes('Id="' + id + '"'));
  const path = /\bTarget="(?:\/xl\/)?(worksheets\/sheet\d+\.xml)"/.exec(rel || '')?.[1];
  check(path, 'Invalid Monthly Prices worksheet location');
  const strings = await xml('xl/sharedStrings.xml', 1048576);
  const shared = [];
  for (const item of strings.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    check(shared.length < 30000);
    shared.push(item[1].replace(/<[^>]*>/g, '').trim());
  }
  const sheetXml = await xml('xl/' + path, 8388608);
  const names = new Map([
    ['copper', 'Copper'], ['aluminum', 'Aluminum'], ['nickel', 'Nickel'],
    ['iron ore, cfr spot', 'Iron ore'], ['phosphate rock', 'Phosphate rock']
  ]);
  const now = new Intl.DateTimeFormat('en', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit'
  }).formatToParts(new Date());
  const current = now.find(p => p.type === 'year').value + '-' + now.find(p => p.type === 'month').value;
  const columns = new Map(), result = {};
  let previous = '';
  for (const row of sheetXml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
    const n = Number(/\br="(\d+)"/.exec(row[1])?.[1]);
    check(n > 0 && n <= 5000 && row[2].length < 65536);
    if (n < 5) continue;
    const cells = new Map();
    for (const cell of row[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      if (!cell[2]) continue;
      const col = /\br="([A-Z]+)\d+"/.exec(cell[1])?.[1];
      if (!col || (n > 5 && col !== 'A' && !columns.has(col))) continue;
      const value = /<v>([^<]*)<\/v>/.exec(cell[2])?.[1];
      if (!value) continue;
      const type = /\bt="([^"]*)"/.exec(cell[1])?.[1] || 'n';
      if (type === 's') {
        check(/^\d+$/.test(value) && Number(value) < shared.length);
        cells.set(col, shared[Number(value)]);
      } else if (type === 'n') cells.set(col, value);
    }
    if (n === 5) {
      for (const [col, label] of cells) {
        const name = names.get(label.toLowerCase());
        if (name) columns.set(col, {name});
      }
      check(columns.size === names.size, 'Missing a required Pink Sheet commodity');
    } else if (n === 6) {
      for (const [col, spec] of columns) {
        const unit = (cells.get(col) || '').toLowerCase().replace(/[()\s]/g, '');
        const ore = spec.name === 'Iron ore';
        // Despite the legacy dmtu heading, the 62% Fe spot series is USD/dry ton.
        const tons = unit === '$/mt' || (ore && (unit === '$/dmtu' || unit === '$/dmt'));
        check(tons || unit === '$/kg', 'Unexpected Pink Sheet unit for ' + spec.name);
        spec.divisor = tons ? 1000 : 1;
        result[spec.name] = {points: [], source: 'World Bank Pink Sheet' + (ore ? ' · 62% Fe, dry basis' : ''), url};
      }
    } else {
      const month = /^(\d{4})M(0[1-9]|1[0-2])$/.exec(cells.get('A') || '');
      if (!month) continue;
      const ym = month[1] + '-' + month[2];
      if (ym > current) continue;
      check(ym > previous, 'Monthly Prices dates are out of order');
      previous = ym;
      for (const [col, {name, divisor}] of columns) {
        if (name === 'Iron ore' && ym < '2008-12') continue;
        const value = Number(cells.get(col));
        if (Number.isFinite(value) && value > 0) {
          check(divisor, 'Missing Pink Sheet unit row');
          result[name].points.push([ym + '-01', Number((value / divisor).toFixed(10))]);
        }
      }
    }
  }
  check([...names.values()].every(name => result[name]?.points.length), 'Incomplete Pink Sheet price history');
  return result;
}

export { parseWorkbook };
