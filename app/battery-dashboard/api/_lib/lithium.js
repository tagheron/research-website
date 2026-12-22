// Asian Metal via BCCh. F019.PPB.PRE.37.D is 99.5% min lithium carbonate, FOB South America.
const LI_URL = 'https://si3.bcentral.cl/Siete/ES/Siete/Cuadro/CAP_EI/MN_EI11/EI_PROD_BAS_DIARIO?id5=SI&idSerie=F019.PPB.PRE.37.D&cbFechaDiaria=';
const LI_LIMIT = 1500000;
const LI_MONTHS = 'Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split(' ');

function lithiumPeriod(year, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'America/Santiago', year: 'numeric', month: 'numeric'
  }).formatToParts(now);
  const current = Number(parts.find(p => p.type === 'year').value);
  if (!/^\d{4}$/.test(String(year)) || ![current, current - 1].includes(Number(year)))
    throw new Error('Use the current or previous calendar year');
  return Number(year) === current ? Number(parts.find(p => p.type === 'month').value) : 13;
}

function parseLithium(text, year, now = new Date()) {
  const cutoff = lithiumPeriod(year, now);
  if (text.length > LI_LIMIT) throw new Error('BCCh response too large');
  let dates, values;
  for (const part of text.split(/<tr\b[^>]*>/i).slice(1)) {
    const row = part.split('</tr>', 1)[0];
    const cells = Array.from(row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi),
      m => m[1].replace(/<[^>]*>/g, '').replace(/&(?:#243|#xf3|oacute);/gi, 'ó')
        .replace(/&(?:nbsp|#160);/gi, ' ').trim());
    if (cells.length < 3) continue;
    if (cells[1] === 'Serie' && cells[2].includes('.Ene.')) dates = cells.slice(2);
    if (cells[1] === 'Litio (dólares/kg)' && row.includes('F019.PPB.PRE.37.D'))
      values = cells.slice(2);
  }
  if (!dates || !values || dates.length !== values.length)
    throw new Error('BCCh USD/kg daily columns missing or misaligned');

  const groups = new Map();
  let previous = 0;
  dates.forEach((label, i) => {
    const match = /^(\d{2})\.([A-Za-z]{3})\.(\d{4})$/.exec(label);
    if (!match || match[3] !== String(year)) throw new Error('Unexpected BCCh date');
    const month = LI_MONTHS.indexOf(match[2]) + 1;
    const day = Date.UTC(Number(year), month - 1, Number(match[1]));
    if (!month || new Date(day).getUTCMonth() !== month - 1 || day <= previous)
      throw new Error('Invalid or unordered BCCh dates');
    previous = day;
    const price = values[i];
    if (month >= cutoff || !price) return;
    if (!/^\d{1,4},\d{3}$/.test(price)) throw new Error('Unexpected BCCh price format');
    const mills = Number(price.replace(',', ''));
    if (mills <= 0) throw new Error('Invalid BCCh price');
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month).push(mills);
  });
  // Exclude sparse months and average thousandths before rounding half up to 5 places.
  const points = [];
  for (const [month, quotes] of groups) {
    if (quotes.length < 10) continue;
    const sum = quotes.reduce((a, b) => a + b, 0);
    const mean = Math.round(sum * 100 / quotes.length) / 100000;
    points.push([String(year) + '-' + String(month).padStart(2, '0') + '-01', mean]);
  }
  if (cutoff > 1 && !points.length) throw new Error('BCCh reported no complete monthly series');
  return {points, source: 'Banco Central de Chile', url: LI_URL + year};
}

async function loadLithium(year) {
  lithiumPeriod(year);
  const response = await fetch(LI_URL + year, {signal: AbortSignal.timeout(23500), headers:{'User-Agent':'BatteryFinanceDashboard/2.0 (personal research)','Accept':'text/html'}, redirect: 'error', cache: 'no-store'});
  if (response.status !== 200 || !response.body) throw new Error('BCCh returned HTTP ' + response.status);
  if (Number(response.headers.get('Content-Length')) > LI_LIMIT) {
    await response.body.cancel();
    throw new Error('BCCh response too large');
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', {fatal:true});
  let size = 0, text = '';
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > LI_LIMIT) {
      await reader.cancel();
      throw new Error('BCCh response too large');
    }
    text += decoder.decode(value, {stream:true});
  }
  return parseLithium(text + decoder.decode(), year);
}

export {loadLithium, parseLithium};
