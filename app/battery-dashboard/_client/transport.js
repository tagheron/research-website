import { parseWorkbook } from "./workbook.js";

const bank = "https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Historical-Data-Monthly.xlsx";

export function makeFeed(unmountSignal) {
  async function send(endpoint, job) {
    const controller = new AbortController();
    const cancel = () => controller.abort();
    if (unmountSignal.aborted) throw new Error("Request cancelled");
    unmountSignal.addEventListener("abort", cancel, {once: true});
    const timer = setTimeout(cancel, 30000);
    try {
      const response = await fetch("/battery-dashboard/api/" + endpoint, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(job),
        signal: controller.signal,
        referrerPolicy: "strict-origin-when-cross-origin",
        credentials: "omit",
      });
      if (response.status === 429) throw new Error("Feed busy. Retry in one minute.");
      if (!response.ok) throw new Error("Feed unavailable");
      return endpoint === "monthly" ? await response.arrayBuffer() : await response.json();
    } finally {
      clearTimeout(timer);
      unmountSignal.removeEventListener("abort", cancel);
    }
  }

  return async function refresh(job) {
    if (job.kind !== "materials") return send("feed",job);
    const result = {materials:{}, errors:[]};
    const [other,lithium] = await Promise.allSettled([
      send("monthly",job).then(bytes => parseWorkbook(bytes,bank)),
      send("lithium",job),
    ]);
    if (other.status === "fulfilled") Object.assign(result.materials, other.value);
    else result.errors.push("World Bank prices unavailable. Keeping saved prices.");
    if (lithium.status === "fulfilled") {
      Object.assign(result.materials,lithium.value.materials);
      result.errors.push(...lithium.value.errors);
    } else result.errors.push("Lithium quotes unavailable. Keeping saved prices.");
    return result;
  };
}
