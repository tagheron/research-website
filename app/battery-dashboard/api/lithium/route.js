import {cache, handle, json} from "../_lib/http.js";
import {loadLithium} from "../_lib/lithium.js";

export const runtime = "nodejs";
const cached = cache(1, 8, 1, 3600);

async function lithium() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone:"America/Santiago", year:"numeric", month:"numeric"
  }).formatToParts(new Date());
  const year = Number(parts.find(p=>p.type==="year").value);
  const january = Number(parts.find(p=>p.type==="month").value) === 1;
  const years = january ? [year-1] : [year-1, year];
  const results = await Promise.allSettled(years.map(loadLithium));
  const valid = results.filter(r=>r.status==="fulfilled").map(r=>r.value);
  if (!valid.length) return {materials:{}, errors:["Lithium quotes unavailable. Saved prices retained."]};
  const merged = {...valid.at(-1), points:valid.flatMap(s=>s.points)};
  return {materials:{"Lithium carbonate":merged},
    errors:valid.length < years.length ? ["Only part of the lithium history could be checked."] : []};
}

export async function POST(request) {
  return handle(request, async job => {
    if (job.kind !== "materials") return json({errors:["Invalid lithium job."]}, 400);
    return json(await cached("lithium", lithium));
  });
}
