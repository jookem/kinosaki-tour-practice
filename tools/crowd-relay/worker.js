/*
 * Kinosaki bath crowd relay (a Cloudflare Worker)
 *
 * What it does
 *   Reads the "Bath House Crowd Status" on Visit Kinosaki's bath page and returns it as simple JSON
 *   the app can read. Browsers block the app from reading that page directly, so this small relay sits
 *   in between. Each reading is reused for 60 seconds, so the tourism site gets roughly one request a
 *   minute however many phones are using the app.
 *
 * What it returns
 *   { "updated": "07:42", "source": "visitkinosaki.com",
 *     "baths": { "jizo": { "open": true, "pct": 35, "n": 21, "cap": 60, "msg": "" }, ... } }
 *   n = people in the bath now, cap = how many it holds, pct = how full it is.
 *   A closed bath has "open": false and msg says when it opens next.
 *
 * How to change it by hand
 *   - SOURCE: the page that has the crowd board.
 *   - NAMES: how each bath's English name on that page maps to the app's bath keys.
 *   - CACHE_SECONDS: how long to reuse a reading.
 *   - If Visit Kinosaki changes its page layout, the patterns in parse() may need updating.
 */
const SOURCE = "https://visitkinosaki.com/about-kinosaki/the-7-mystic-onsen/";
const CACHE_SECONDS = 60;
const NAMES = {
  "jizo-yu": "jizo",
  "yanagi-yu": "yana",
  "ichino-yu": "ichi",
  "goshono-yu": "gosho",
  "mandara-yu": "manda",
  "kono-yu": "kono",
  "satono-yu": "sato",
  "sato-yu": "sato",
};

export function parse(html) {
  const out = { updated: "", source: "visitkinosaki.com", baths: {} };
  const start = html.indexOf('id="congestion"');
  if (start < 0) return out;
  const box = html.slice(start);
  // the numbers: one small chart script per bath, keyed by a chart id
  const charts = {};
  const re =
    /getElementById\("Chart_(\d+)_all"\)[\s\S]*?data:\s*\[\s*(\d+)\s*,\s*(\d+)\s*\][\s\S]*?percent:\s*([\d.]+)\s*,\s*date:\s*"([^"]*)"/g;
  for (let m; (m = re.exec(box));) charts[m[1]] = { n: +m[2], free: +m[3], pct: +m[4], date: m[5] };
  // the bath boxes: name, closed or not, and which chart belongs to it
  const parts = box.split(/<div class="facility(?=[ "])/).slice(1);
  for (const p of parts) {
    const name = (p.match(/class="facility-name">([^<]+)</) || [])[1];
    if (!name) continue;
    const k = NAMES[name.trim().toLowerCase()];
    if (!k) continue;
    const closed = /^\s*closing/.test(p) || /closing-mark/.test(p.slice(0, 600));
    const id = (p.match(/Chart(?:count)?_(\d+)_all/) || [])[1];
    const c = id && charts[id];
    const msg = ((p.match(/class="open-info">([^<]*)</) || [])[1] || "").trim();
    if (!closed && c) {
      const cap = c.n + c.free;
      out.baths[k] = {
        open: true,
        pct: Math.round(c.pct || (cap ? (100 * c.n) / cap : 0)),
        n: c.n,
        cap,
        msg,
      };
      if (c.date) out.updated = c.date.replace(/^.*?(\d{1,2}:\d{2}).*$/, "$1");
    } else out.baths[k] = { open: false, msg };
  }
  return out;
}

let last = null; // the most recent reading: { t: time, body: JSON text }

export default {
  async fetch(request, env, ctx) {
    const headers = {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": `public, max-age=${CACHE_SECONDS}`,
    };
    // reuse a recent reading (kept in memory, and in Cloudflare's cache where it's available)
    if (last && Date.now() - last.t < CACHE_SECONDS * 1000) return new Response(last.body, { headers });
    const cache = caches.default,
      key = new Request("https://crowd-relay.cache/latest");
    const hit = await cache.match(key);
    if (hit) return new Response(hit.body, { headers });
    try {
      const r = await fetch(SOURCE, {
        headers: { "user-agent": "Kinosaki Town Walk crowd relay" },
        cf: { cacheTtl: CACHE_SECONDS, cacheEverything: true },
      });
      const body = JSON.stringify(parse(await r.text()));
      last = { t: Date.now(), body };
      ctx.waitUntil(cache.put(key, new Response(body, { headers })));
      return new Response(body, { headers });
    } catch (e) {
      return new Response(JSON.stringify({ error: "source unavailable" }), { status: 502, headers });
    }
  },
};
