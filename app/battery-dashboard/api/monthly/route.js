import {cache, handle, headers, json, readLimited} from "../_lib/http.js";

export const runtime = "nodejs";
const bank = "https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Historical-Data-Monthly.xlsx";
const monthly = cache(1, 6, 1, 3600);

async function workbook() {
  const r = await fetch(bank, {signal:AbortSignal.timeout(24500), redirect:"error", cache:"no-store"});
  if (!r.ok) throw new Error("Workbook unavailable");
  const bytes = await readLimited(r, 8388608);
  // Do not cache an HTTP 200 error page in place of an XLSX archive.
  if (bytes[0] !== 80 || bytes[1] !== 75) throw new Error("Unexpected workbook");
  return bytes;
}

export async function POST(request) {
  return handle(request, async job => {
    if (job.kind !== "materials") return json({errors:["Invalid monthly job."]}, 400);
    const bytes = await monthly("bank", workbook);
    return new Response(bytes, {headers:{...headers, "Content-Type":"application/octet-stream"}});
  });
}
