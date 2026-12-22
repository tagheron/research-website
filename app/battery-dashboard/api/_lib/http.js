// All three endpoints take a small JSON job and contact fixed public providers.
export const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin"
};

export function json(value, status = 200) {
  return Response.json(value, {status, headers});
}

export async function readLimited(message, limit) {
  if (Number(message.headers.get("content-length")) > limit) throw new RangeError();
  if (!message.body) return new Uint8Array();
  const reader = message.body.getReader(), chunks = [];
  let size = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new RangeError();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function sameOrigin(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = request.headers.get("origin");
  if (origin === null) return true; // Non-browser requests have no Origin.
  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  const protocol = request.headers.get("x-forwarded-proto") === "https" ? "https:" : url.protocol;
  return origin === protocol + "//" + host;
}

class Busy extends Error {}

// Bound retained results, requests per minute and parallel work per Node instance.
// Joining an already running job does not spend additional provider capacity.
export function cache(limit, perMinute, parallel, seconds) {
  const entries = new Map(), pending = new Map();
  let windowStart = 0, count = 0;
  return async (key, load) => {
    const now = Date.now();
    if (entries.get(key)?.expires > now) return entries.get(key).value;
    if (pending.has(key)) return pending.get(key);
    if (now - windowStart >= 60000) { windowStart = now; count = 0; }
    if (pending.size >= parallel || count >= perMinute) throw new Busy();
    count++;
    const job = Promise.resolve().then(load);
    pending.set(key, job);
    try {
      const value = await job;
      // Allow a retry soon if any part of the response was missing.
      const ttl = value.errors?.length ? 15 : seconds;
      entries.delete(key);
      if (entries.size >= limit) entries.delete(entries.keys().next().value);
      entries.set(key, {value, expires: Date.now() + ttl * 1000});
      return value;
    } finally {
      pending.delete(key);
    }
  };
}

export async function handle(request, run) {
  const fail = (code, reason) => json({errors: [reason]}, code);
  if (request.method !== "POST") return fail(405, "Use POST.");
  if (!sameOrigin(request)) return fail(403, "Request origin rejected.");
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return fail(415, "Expected application/json.");
  let job;
  try {
    job = JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(await readLimited(request, 3000)));
  } catch (error) {
    return error instanceof RangeError ? fail(413, "Request too large.") : fail(400, "Invalid JSON.");
  }
  if (!job || typeof job !== "object" || Array.isArray(job)) return fail(400, "Expected a job object.");
  try {
    return await run(job);
  } catch (error) {
    if (error instanceof Busy) return fail(429, "Feed busy. Try again in one minute.");
    return fail(502, "The provider did not respond with usable data.");
  }
}
