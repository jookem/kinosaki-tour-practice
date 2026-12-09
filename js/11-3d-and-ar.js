/*
 * 11. 3D view
 *
 * What it does
 *   - Opens 3d.html in a full-screen frame at the current stop (#stop-3) or the whole route (#overview),
 *     and closes it when the 3D page sends {kt3d: "close"}.
 *   - Opens the AR camera (ar.html) pointed at a place, from the AR button on the map card
 *     (guide training) or the AR camera button (self-guided tour).
 *
 * How to change it by hand
 *   - The AR page gets the place to point at as ar.html#next=<place key>. Place keys are in js/data/places.js.
 *   - In guide training, the place comes from the matching stop in js/data/visitor-tour.js (its "sid"),
 *     or from the stop's map pins in js/data/map-drawing.js if there's no match.
 */

function open3d() {
  stopSpeech();
  const m = (STOPS[idx].id || "").match(/^s(\d+)$/),
    h = m ? "#stop-" + m[1] : "#overview",
    f = document.getElementById("f3d");
  document.getElementById("v3d").hidden = false;
  if (!f.src) f.src = "3d.html" + h;
  else {
    try {
      f.contentWindow.location.hash = h;
    } catch (e) {
      f.src = "3d.html" + h;
    }
  }
}
// open the AR camera aimed at place key k (no key: it shows every nearby place)
function openAR(k) {
  stopSpeech();
  const f = document.getElementById("far"),
    h = k ? "#next=" + k : "";
  document.getElementById("var").hidden = false;
  if (!f.src) f.src = "ar.html" + h;
  else {
    try {
      f.contentWindow.location.hash = h;
    } catch (e) {
      f.src = "ar.html" + h;
    }
    sendARInfo();
  }
}
// ---- What the AR labels and tap cards show ----
// arInfo() collects, for each place key: today's open/closed status, the story told there (the visitor
// narration for that stop), a photo, and in Guide training the guide notes (where to stand, target time,
// cues). It also lists shops and food from js/data/lookup-places.js. It's sent to ar.html when the AR view
// opens and again every minute while it's open, so the open/closed status stays current.
// To change the wording of a status, edit arStatus(). To show other shop categories, edit AR_SHOP_CATS.
const AR_SHOP_CATS = ["Food & drink", "Cafes & sweets", "Shops"];
function arHour(h) {
  const H = Math.floor(h) % 24,
    M = Math.round((h - Math.floor(h)) * 60);
  return LANG === "ja" ? `${H}:${String(M).padStart(2, "0")}` : fmtH(h);
}
// returns { s: text, c: "ok" | "no" | "" } or null when there's nothing to say
function arStatus(x, now) {
  const ja = LANG === "ja";
  const W = (en, j, c) => ({ s: ja ? j : en, c });
  if (x.bath) {
    const s = bathState(x.bath, now);
    if (s.st === "open") return W("Open now · last entry 10:30 pm", "営業中・最終受付22:30", "ok");
    if (s.st === "later") return W(`Opens at ${arHour(s.at)} today`, `本日${arHour(s.at)}から`, "");
    if (s.st === "reno") return W("Closed for renovation", "改装のため休館中", "no");
    if (s.st === "off") return W("Closed today (weekly day off)", "本日定休日", "no");
    return W("Closed for tonight", "本日の受付は終了", "no");
  }
  let iv;
  if (x.shop) {
    const sp = SHOPS[x.shop];
    if (sp.off !== undefined && now.getDay() === sp.off) return W("Closed today", "本日定休日", "no");
    iv = now.getDay() === 0 && sp.hSun ? sp.hSun : sp.h;
  } else {
    if (!x.h) return null;
    iv = x.h[now.getDay()];
    if (!iv) return null;
    if (!iv.length) return W("Closed today", "本日定休日", "no");
  }
  const h = hrs(now);
  for (const [a, b] of iv)
    if (h >= a && h < b)
      return b >= 24
        ? W("Open now", "営業中", "ok")
        : W(`Open now · until ${arHour(b)}`, `営業中・${arHour(b)}まで`, "ok");
  const nx = iv.find(([a]) => a > h);
  return nx
    ? W(`Closed now · opens ${arHour(nx[0])}`, `準備中・${arHour(nx[0])}から`, "")
    : W("Closed for today", "本日の営業は終了", "no");
}
function arInfo() {
  const now = new Date(),
    L = LANG === "ja" ? "ja" : "en",
    guide = APP !== "visit",
    pois = {};
  PINS.forEach((p) => {
    const k = p.k,
      o = {};
    o.st = BATHS[k] ? arStatus({ bath: k }, now) : SHOPS[k] ? arStatus({ shop: k }, now) : null;
    // the stop where this place is talked about: its bath stop first, then the stop that starts there
    const v =
      VTOUR.find((x) => x.bath === k) ||
      VTOUR.find((x) => x.pins[0] === k && x.sid !== "welcome") ||
      VTOUR.find((x) => x.pins.includes(k));
    if (v) {
      o.title = v[L].t;
      o.say = v[L].say.map(vResolve).filter((s) => s.trim());
    }
    if (PHOTOS[k]) o.photo = ["img/" + PHOTOS[k][0][0] + ".jpg", PHOTOS[k][0][1]];
    if (guide && v) {
      const s = STOPS.find((x) => x.id === v.sid);
      if (s)
        o.note = {
          stop: LANG === "ja" ? (s.eyebrow || "").replace(/^Stop (\w+)/, "スポット$1") : s.eyebrow || "",
          where: s.where ? resolve(T(s.where), STOPS.indexOf(s)).replace(/<[^>]+>/g, "") : "",
          by: s.by || "",
          min: s.min || 0,
          cues: (s.cues || [])
            .map((c) => resolve(c, STOPS.indexOf(s)))
            .filter((c) => c && !/^Crab: ?$/.test(c)),
        };
    }
    pois[k] = o;
  });
  const shops = LOOKUP.filter((x) => AR_SHOP_CATS.includes(x.c) && x.lat).map((x) => ({
    n: x.n,
    kind: x.k,
    lat: x.lat,
    lng: x.lng,
    note: x.note || "",
    st: arStatus(x, now),
  }));
  // literary monuments and then-and-now photos (js/data/ar-extras.js), in the current language
  const li = L === "ja" ? 1 : 0;
  const lit = MONUMENTS.map((m) => ({
    k: m.k,
    n: m.au[li],
    years: m.years,
    lat: m.lat,
    lng: m.lng,
    where: m.where[li],
    text: m[L],
    poem: m.poem,
    tr: L === "ja" ? "" : m.tr,
  }));
  const then = THEN_NOW.map((x) => ({
    k: x.k,
    n: x.title[li],
    lat: x.lat,
    lng: x.lng,
    img: x.img,
    text: x[L],
    credit: x.credit,
    extra: (x.extra || []).map(([src, cap]) => [src, cap[li]]),
  }));
  // bath hopping progress and crowd levels (js/14-bath-game-and-crowd.js)
  const game = { baths: bgBaths().map((k) => ({ k, n: bgName(k) })), done: BG.done, finished: BG.finished };
  const crowd = {};
  if (CROWD && CROWD.baths)
    for (const k in CROWD.baths) {
      const c = CROWD.baths[k];
      if (c && c.open && typeof c.pct === "number")
        crowd[k] = Object.assign(
          { pct: c.pct, n: c.n, cap: c.cap, at: CROWD.updated || "" },
          crowdWord(c.pct)
        );
    }
  return {
    pois,
    shops,
    lit,
    then,
    game,
    crowd,
    guide,
    voice: store("kt_voice") || "",
    rate: typeof rate === "number" ? rate : 1,
  };
}
function sendARInfo() {
  const f = document.getElementById("far");
  try {
    if (f.contentWindow) f.contentWindow.postMessage({ ktarInfo: arInfo() }, "*");
  } catch (e) {}
}
addEventListener("message", (e) => {
  if (e.data && e.data.ktar === "hello") sendARInfo();
});
setInterval(() => {
  if (!document.getElementById("var").hidden) sendARInfo();
}, 60000);
// the place to aim at for the guide stop on screen
function guideARKey() {
  const id = STOPS[idx].id,
    v = VTOUR.find((x) => x.sid === id),
    m = STOPMAP[id];
  return (v && v.pins[0]) || (m && (m.next || m.here[0])) || "";
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".map3d")) open3d();
  if (e.target.closest(".mapar")) openAR(guideARKey());
});
addEventListener("message", (e) => {
  if (e.data && e.data.kt3d === "close") document.getElementById("v3d").hidden = true;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.getElementById("v3d").hidden)
    document.getElementById("v3d").hidden = true;
});
