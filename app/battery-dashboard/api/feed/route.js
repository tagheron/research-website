import data from "../../_client/data.json" with {type: "json"};
import {fetchFeed} from "../_lib/market-feeds.js";
import {cache, handle, json} from "../_lib/http.js";

export const runtime = "nodejs";
const periods = new Set(["5d","1mo","3mo","6mo","ytd","1y","2y","5y","10y","max"]);
const catalog = data.catalog;
const allowed = new Set(catalog.companies
  .filter(c=>["Public","ETF","Future"].includes(c.status))
  .map(c=>c.ticker));
const stockCache = cache(72, 96, 12, 600);
const researchCache = cache(16, 16, 4, 600);

async function feed(job) {
  if (job.kind === "research") {
    const query = typeof job.query === "string" ? job.query.replace(/\s+/g," ").trim() : "";
    if (!query || query.length > 120 || /[<>]/.test(query) || /\p{Cc}/u.test(query))
      return json({research:[], errors:["Enter a research topic of up to 120 characters."]}, 400);
    return json(await researchCache(query, ()=>fetchFeed({kind:"research", query}, catalog)));
  }
  if (job.kind !== "stocks") return json({errors:["Unsupported feed."]}, 400);
  const period = job.period ?? "1y";
  const result = {stocks:{}, caps:{}, errors:[]};
  if (!periods.has(period)) return json({...result, errors:["Unsupported stock period."]}, 400);
  const list = Array.isArray(job.tickers) ? job.tickers : [];
  const unique = [...new Set(list.map(t=>typeof t==="string" ? t.trim().toUpperCase() : ""))];
  const tickers = unique.filter(t=>allowed.has(t));
  if (!tickers.length) return json({...result, errors:["Select at least one listed ticker."]}, 400);
  if (tickers.length < unique.length) result.errors.push("Skipped unknown or private tickers.");
  if (tickers.length > 6) result.errors.push("Only the first six listed tickers were refreshed.");
  // Key by period and symbol so overlapping sectors share one fetch per company.
  const batches = await Promise.all(tickers.slice(0,6).map(ticker=>
    stockCache(period + "/" + ticker, ()=>fetchFeed({kind:"stocks", period, tickers:[ticker]}, catalog))));
  for (const item of batches) {
    Object.assign(result.stocks, item.stocks);
    Object.assign(result.caps, item.caps);
    result.errors.push(...item.errors);
  }
  return json(result);
}

export async function POST(request) {
  return handle(request, feed);
}
