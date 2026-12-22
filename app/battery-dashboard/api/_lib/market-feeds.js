import {readLimited} from "./http.js";
// A call updates only the requested series. Missing keys leave cached data untouched.
export async function fetchFeed(job, catalog) {
  const errors = [];
  const now = Date.now();
  const iso = ms => new Date(ms).toISOString().slice(0, 10);
  const today = iso(now);
  const validDay = date => /^\d{4}-\d{2}-\d{2}$/.test(date)
    && Number.isFinite(Date.parse(date)) && iso(Date.parse(date)) === date && date <= today;

  async function request(url, type, timeout = 13000) {
    const signal = AbortSignal.timeout(timeout);
    const response = await fetch(url, {
      headers: {Accept: type, "User-Agent": "BatteryFinanceDashboard/2.0 (personal research)"},
      redirect: "error", cache: "no-store", signal
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const body = new TextDecoder().decode(await readLimited(response, 4000000));
    return type === "application/json" ? JSON.parse(body) : body;
  }

  if (job?.kind === "stocks") {
    const stocks = {}, caps = {};
    const period = job.period ?? "1y";
    if (!["5d","1mo","3mo","6mo","ytd","1y","2y","5y","10y","max"].includes(period)) {
      return {stocks, caps, errors:["Select a supported stock period."]};
    }
    const allowed = new Map();
    for (const item of catalog?.companies ?? []) {
      if (["Public","ETF","Future"].includes(item.status) && /^[A-Z][A-Z0-9.=-]{0,11}$/.test(item.ticker)) {
        allowed.set(item.ticker, item.status);
      }
    }
    const requested = Array.isArray(job.tickers) ? job.tickers : [];
    const distinct = [...new Set(requested.map(t => typeof t === "string" ? t.trim().toUpperCase() : ""))];
    const valid = distinct.filter(t => allowed.has(t));
    if (!valid.length) return {stocks, caps, errors:["Select at least one listed ticker."]};
    if (distinct.length > valid.length) errors.push("Skipped unknown or private tickers.");
    if (valid.length > 6) errors.push("Only the first six listed tickers were refreshed.");
    const tickers = valid.slice(0, 6);
    // The US listings in the catalog are dated in New York. Daily Yahoo bars are
    // stamped at regular open, never use today's bar until the provider confirms close.
    const ny = new Intl.DateTimeFormat("en-CA", {
      timeZone:"America/New_York", year:"numeric", month:"2-digit", day:"2-digit"
    }).formatToParts(now);
    const nyPart = name => ny.find(p => p.type === name).value;
    const marketDay = [nyPart("year"),nyPart("month"),nyPart("day")].join("-");
    async function seriesFor(ticker) {
      const sym = encodeURIComponent(ticker);
      // range=max silently returns monthly bars. Use explicit timestamps instead.
      const range = period === "max" ? "period1=0&period2=" + Math.floor(now/1000) : "range=" + period;
      const url = "https://query2.finance.yahoo.com/v8/finance/chart/" + sym + "?interval=1d&" + range;
      const payload = await request(url, "application/json");
      const row = payload?.chart?.result?.[0];
      const meta = row?.meta, close = row?.indicators?.quote?.[0]?.close;
      if (meta?.symbol !== ticker || meta.currency !== "USD" ||
          (meta.dataGranularity && meta.dataGranularity !== "1d") ||
          !Array.isArray(row.timestamp) || !Array.isArray(close)) return;
      const end = meta.currentTradingPeriod?.regular?.end;
      const sessionOver = Number.isFinite(end) && end * 1000 <= now
        && end * 1000 >= Date.parse(marketDay) && meta.regularMarketTime >= end;
      const days = new Map();
      for (let i = 0; i < row.timestamp.length; i++) {
        const ts = row.timestamp[i], price = close[i];
        if (!(Number.isFinite(ts) && ts > 0 && ts * 1000 <= now &&
              Number.isFinite(price) && price > 0)) continue;
        const date = iso(ts * 1000);
        if (date > marketDay || (date === marketDay && !sessionOver)) continue;
        days.set(date, price);
      }
      if (days.size) stocks[ticker] = {
        points:[...days].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0),
        source:"Yahoo Finance · Close", url:"https://finance.yahoo.com/quote/" + sym + "/history/"
      };
    }
    async function capFor(ticker) {
      const url = "https://stockanalysis.com/stocks/" + ticker.toLowerCase() + "/market-cap/";
      const body = await request(url, "text/html", 6000);
      // Read the latest dated entry of the company's market cap table only.
      // Neighboring peer-company values must never be picked as the issuer's cap.
      if (body.match(/"tickerSymbol"\s*:\s*"([^"]+)"/)?.[1] !== ticker ||
          !/\bUSD\b/.test(body) || !/Market Cap(?:<\/span>)?\s+History/i.test(body)) return;
      const row = body.match(/tables:\s*\{\s*annual:\s*\[\s*\{([^}]{1,250})\}/)?.[1];
      const date = row?.match(/(?:^|,)\s*d:\s*"(\d{4}-\d\d-\d\d)"/)?.[1];
      const cap = Number(row?.match(/(?:^|,)\s*v:\s*(\d+(?:\.\d+)?)\s*(?:,|$)/)?.[1]);
      if (validDay(date) && date <= marketDay && Number.isFinite(cap) && cap > 0) {
        caps[ticker] = {cap, date, source:"Stock Analysis", url};
      }
    }
    const companies = tickers.filter(t => allowed.get(t) === "Public");
    await Promise.allSettled([...tickers.map(seriesFor), ...companies.map(capFor)]);
    const failed = tickers.filter(t => !stocks[t]);
    if (failed.length) errors.push("No completed USD closes returned for " + failed.join(", ") + ".");
    const missing = companies.filter(t => !caps[t]);
    if (missing.length) errors.push("No market cap update for " + missing.join(", ") + ".");
    return {stocks, caps, errors};
  }

  if (job?.kind !== "research") return {errors:["Unsupported feed."]};
  const query = typeof job.query === "string" ? job.query.replace(/\s+/g," ").trim() : "";
  if (!query || query.length > 120 || /[<>\u0000-\u001f]/.test(query)) {
    return {research:[], errors:["Enter a research topic of up to 120 characters."]};
  }
  const q = new URLSearchParams({q:query}).toString().slice(2);
  const yearAgo = iso(now - 365*86400000);
  const entities = {amp:"&", lt:"<", gt:">", apos:"'", quot:'"', nbsp:" ", ndash:"–", mdash:"—"};
  function plain(value, max = 500) {
    if (typeof value !== "string") return "";
    return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (raw,key) => {
        if (key[0] !== "#") return Object.hasOwn(entities,key) ? entities[key] : raw;
        const cp = /^#x/i.test(key) ? parseInt(key.slice(2),16) : Number(key.slice(1));
        return cp >= 32 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff)
          ? String.fromCodePoint(cp) : " ";
      })
      .replace(/<[^>]{0,1000}>/g,"").replace(/[<>\u0000-\u001f]/g," ")
      .replace(/\s+/g," ").trim().slice(0,max);
  }
  async function papers() {
    const url = "https://api.crossref.org/works?query.title=" + q +
      "&filter=type:journal-article,from-pub-date:" + yearAgo + ",until-pub-date:" + today +
      "&rows=16&select=DOI,title,published-online,published,container-title,publisher,type";
    const records = (await request(url,"application/json"))?.message?.items ?? [];
    const rows = [];
    for (const item of records) {
      const doi = item?.DOI;
      if (item?.type !== "journal-article" || typeof doi !== "string" ||
          !/^10\.\d{4,9}\/[^\s<>]{1,350}$/.test(doi)) continue;
      const title = plain(item.title?.[0]);
      // A year or month alone cannot be displayed as an exact publication date.
      const date = ["published-online","published"].map(field => {
        const parts = item[field]?.["date-parts"]?.[0];
        if (Array.isArray(parts) && parts.length === 3 && parts.every(Number.isInteger))
          return parts.map(n => String(n).padStart(2,"0")).join("-");
      }).find(d => validDay(d) && d >= yearAgo);
      if (!date || !title) continue;
      const source = plain(item["container-title"]?.[0],120) || plain(item.publisher,120) || "Crossref";
      rows.push({title, date, source, url:"https://doi.org/" + doi.split("/").map(encodeURIComponent).join("/"),
        kind:"Paper",topic:query,note:"Journal article indexed by Crossref."});
    }
    return rows;
  }
  async function headlines() {
    const rss = await request("https://news.google.com/rss/search?q=" + q + "&hl=en-US&gl=US&ceid=US:en",
      "application/rss+xml, application/xml, text/xml", 9200);
    const rows = [];
    // Only known Google News RSS elements. Never render summary HTML or resolve XML entities.
    for (const match of rss.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item\s*>/gi)) {
      const tag = name => match[1].match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + "\\s*>","i"))?.[1] ?? "";
      const source = plain(tag("source"),120);
      let title = plain(tag("title"));
      const suffix = " - " + source;
      if (source && title.endsWith(suffix)) title = title.slice(0, -suffix.length).trim();
      const time = Date.parse(plain(tag("pubDate"),90));
      const url = plain(tag("link"),4096);
      if (!title || !Number.isFinite(time) || time > now || iso(time) < yearAgo ||
          !/^https:\/\/news\.google\.com\/(?:rss\/)?articles\/[a-zA-Z0-9_=-]+(?:\?[^\s"'<>]*)?$/.test(url)) continue;
      rows.push({title, date:iso(time), source:source || "Google News", url,
        kind:"News", topic:query, note:"Headline via Google News."});
    }
    return rows;
  }
  async function alternativeNews(){
    const xml=await request("https://www.bing.com/news/search?q="+q+"&format=rss","application/rss+xml, application/xml, text/xml",10200);
    const rows=[];
    for(const m of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item\s*>/gi)){
      const field=(n,max)=>plain(m[1].match(new RegExp("<"+n+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+n+"\\s*>","i"))?.[1]||"",max);
      const title=field("title",460), source=field("News:Source",120), stamp=Date.parse(field("pubDate",80));
      if(!title||!Number.isFinite(stamp)||stamp>now||iso(stamp)<yearAgo) continue;
      try{
        let out=new URL(field("link",4096));
        if(out.hostname==="www.bing.com"&&out.searchParams.has("url"))out=new URL(out.searchParams.get("url"));
        if(out.protocol!=="https:"||out.username||out.password||!out.hostname.includes("."))continue;
        rows.push({title,source:source||out.hostname,date:iso(stamp),kind:"News",url:out.href,topic:query,note:"Headline via Bing News."});
      }catch{}
    }
    return rows;
  }
  async function findNews(){
    try{
      const results=await headlines();
      if(results.length)return results;
    }catch{}
    return alternativeNews();
  }

  const seen = new Set(), research = [];
  const results = await Promise.allSettled([papers(),findNews()]);
  results.forEach((result,i) => {
    const label = i ? "News feeds" : "Crossref";
    if (result.status !== "fulfilled") {
      const reason = String(result.reason?.message||'');
      const code = /HTTP [45]\d\d/.exec(reason)?.[0] || result.reason?.name || 'error';
      return errors.push(label + " unavailable (" + code + "). Try again later.");
    }
    if (!result.value.length) return errors.push(label + " returned no dated results from the past year.");
    let count = 0;
    for (const row of result.value.sort((a,b) => b.date.localeCompare(a.date))) {
      const key = row.title.toLowerCase().replace(/\s+/g," ");
      if (seen.has(row.url) || seen.has(key)) continue;
      seen.add(row.url);
      seen.add(key);
      research.push(row);
      if (++count >= 12) break;
    }
  });
  return {research:research.sort((a,b) => b.date.localeCompare(a.date)), errors};
}
