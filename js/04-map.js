/*
 * 4. Stop map and small helpers
 *
 * What it does
 *   - mapHTML(): draws the town map for a stop, zoomed to its places, with the route and a "Whole route" button.
 *   - QA: common guest questions and short answers, shown on the Before the tour page.
 *   - esc(), fmtP(), paras(): helpers that turn text into safe HTML (fmtP turns *word* into emphasis).
 *
 * How to change it by hand
 *   - Edit QA to change the quick answers. The map drawing itself is in data/map-drawing.js.
 */

// mapHTML(stopId) draws the town map (TOWN, an SVG) zoomed to that stop, with its places marked from MAPXY.
function mapHTML(id) {
  const m = STOPMAP[id];
  if (!m) return "";
  const shown = [...m.here, ...(m.next && !m.here.includes(m.next) ? [m.next] : [])];
  // one marker per code (2b = Mikuni + Ueda)
  const groups = [];
  PINS.forEach((p) => {
    if (!shown.includes(p.k)) return;
    let g = groups.find((g) => g.c === p.c);
    if (!g) {
      g = { c: p.c, ps: [], st: m.here.includes(p.k) ? "here" : "next" };
      groups.push(g);
    }
    g.ps.push(p);
  });
  const FW = 945,
    FH = 388,
    gx = (g) => g.ps.reduce((a, p) => a + MAPXY[p.k][0], 0) / g.ps.length,
    gy = (g) => g.ps.reduce((a, p) => a + MAPXY[p.k][1], 0) / g.ps.length;
  groups.forEach((g) => {
    g.x = gx(g);
    g.y = gy(g);
  });
  // stops already walked: everything in PINS before the first stop shown here
  const firstIdx = m.here.length
    ? Math.min(...m.here.map((k) => PINS.findIndex((p) => p.k === k)))
    : m.next
      ? 0
      : PINS.length;
  const pastCodes = [
    ...new Set(
      PINS.slice(0, Math.max(0, firstIdx))
        .filter((p) => !shown.includes(p.k))
        .map((p) => p.c)
    ),
  ];
  // zoomed view around this stop, or the whole route
  let vx = 0,
    vy = 0,
    vw = FW,
    vh = FH;
  if (!mapWhole && groups.length) {
    const xs = groups.map((g) => g.x),
      ys = groups.map((g) => g.y),
      pad = 60;
    let x0 = Math.min(...xs) - pad,
      x1 = Math.max(...xs) + pad,
      y0 = Math.min(...ys) - pad,
      y1 = Math.max(...ys) + pad;
    vw = Math.max(x1 - x0, 320);
    vh = Math.max(y1 - y0, vw * 0.72);
    vw = Math.max(vw, vh / 0.72);
    vx = (x0 + x1) / 2 - vw / 2;
    vy = (y0 + y1) / 2 - vh / 2;
    if (vw > FW) {
      vw = FW;
      vx = 0;
    } else vx = Math.min(Math.max(vx, 0), FW - vw);
    if (vh > FH) {
      vh = FH;
      vy = 0;
    } else vy = Math.min(Math.max(vy, 0), FH - vh);
  }
  const k = vw / FW,
    R = Math.max(8, 16 * k * 1.3),
    fs = R * 0.8;
  let svg = TOWN;
  const ICONR = {
    sato: 13,
    jizo: 13,
    yana: 13,
    ichi: 13,
    gosho: 13,
    manda: 13,
    kono: 13,
    fbya: 10,
    fbic: 10,
    fbmo: 10,
  };
  pastCodes.forEach((c) => {
    const ps = PINS.filter((p) => p.c === c);
    const ir0 = ps.every((p) => ICONR[p.k]) ? Math.max(...ps.map((p) => ICONR[p.k])) : 0;
    const x = ps.reduce((a, p) => a + MAPXY[p.k][0], 0) / ps.length + ir0 * 0.72,
      y = ps.reduce((a, p) => a + MAPXY[p.k][1], 0) / ps.length + ir0 * 0.72;
    svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R * 0.45).toFixed(1)}" fill="#3F6E43" stroke="#fff" stroke-width="${(R * 0.15).toFixed(1)}"/>`;
  });
  groups.forEach((g) => {
    const here = g.st === "here",
      col = here ? "#B36414" : "#3F6E43";
    const ir = g.ps.every((p) => ICONR[p.k]) ? Math.max(...g.ps.map((p) => ICONR[p.k])) : 0;
    let bx = g.x,
      by = g.y,
      br = R;
    if (ir) {
      // keep the bath or foot bath icon visible: ring it, put the stop number on a badge
      svg += `<circle cx="${g.x.toFixed(1)}" cy="${g.y.toFixed(1)}" r="${(ir + 2.6).toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.4"/>`;
      br = R * 0.78;
      const others = groups.filter((o) => o !== g && Math.hypot(o.x - g.x, o.y - g.y) < ir * 4);
      let dx = 0.75,
        dy = 0.66;
      if (others.length) {
        dx = g.x - others.reduce((a, o) => a + o.x, 0) / others.length;
        dy = g.y - others.reduce((a, o) => a + o.y, 0) / others.length;
        const L = Math.hypot(dx, dy) || 1;
        dx /= L;
        dy /= L;
      }
      const d = ir + br * 0.45;
      bx = g.x + dx * d;
      by = g.y + dy * d;
    }
    const bfs = br * 0.8;
    svg += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${br.toFixed(1)}" fill="${here ? col : "#fff"}" stroke="${here ? "#fff" : col}" stroke-width="${(br * 0.22).toFixed(1)}"/>`;
    svg += `<text x="${bx.toFixed(1)}" y="${(by + bfs * 0.36).toFixed(1)}" font-size="${bfs.toFixed(1)}" font-weight="700" text-anchor="middle" fill="${here ? "#fff" : col}">${g.c}</text>`;
    if (!here)
      svg += `<text x="${bx.toFixed(1)}" y="${(ir ? by + br * 2.25 : by - br * 1.45).toFixed(1)}" font-size="${(fs * 0.9).toFixed(1)}" font-weight="700" text-anchor="middle" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="${(fs * 0.35).toFixed(1)}">Next</text>`;
  });
  let info = "";
  const hp = m.here.length ? pin(m.here[0]) : null,
    lp = m.here.length ? pin(m.here[m.here.length - 1]) : null,
    np = m.next ? pin(m.next) : null;
  if (lp && np && np !== lp) {
    const d = distDir(lp, np);
    info = `<b>Next:</b> ${np.c} ${esc(np.n)}, about ${d.m} m ${d.dir} (${d.min} min walk).`;
  } else if (hp && !np) {
    info = `This is the last stop.`;
  } else if (np) {
    info = `<b>Start:</b> ${np.c} ${esc(np.n)}.`;
  }
  const rows = m.here
    .map((k) => {
      const p = pin(k),
        ph = PHOTOS[k];
      return `<div class="subrow"><span class="subcode">${p.c}</span>${ph ? `<button class="thumb inrow" data-img="${ph[0][0]}" data-cap="${esc(ph[0][1])}" aria-label="Enlarge photo: ${esc(ph[0][1])}"><img src="${photoSrc(ph[0][0])}" alt="" loading="lazy"></button>` : `<span class="nothumb"></span>`}<div class="subtext"><span class="subname">${esc(p.n)}</span>${p.note ? `<small>${esc(p.note)}</small>` : ""}<span class="sublinks"><a class="sublink" href="${gmaps(p)}" target="_blank" rel="noopener">Map</a><a class="sublink" href="${gstreet(p)}" target="_blank" rel="noopener">Street View</a></span></div></div>`;
    })
    .join("");
  const go =
    np && np !== lp
      ? `<a class="maplink go" href="${gdir(np)}" target="_blank" rel="noopener">Walk to ${np.c} ${esc(np.n)}</a>`
      : "";
  return `<div class="mapcard"><div class="townmap"><svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" xmlns="http://www.w3.org/2000/svg" font-family="Helvetica,Arial,sans-serif" role="img" aria-label="Town map. ${esc(info.replace(/<[^>]+>/g, ""))}">${svg}</svg><button class="mapzoom" type="button">${mapWhole ? ICON.zoom + "Zoom in" : ICON.map + "Whole route"}</button><button class="mapar" type="button" aria-label="Open the AR camera">AR</button><button class="map3d" type="button" aria-label="Open the 3D town view">3D</button></div>${rows ? `<div class="subrows">${rows}</div>` : ""}<div class="mapinfo">${info}</div>${go}</div>`;
}

const QA = [
  ["Which baths can I use today?", "{bathsnow} Last entry is 10:30 pm."],
  ["I have a tattoo. Is that OK?", "Yes, all the public bath houses in Kinosaki are tattoo-friendly."],
  ["How hot is the water?", "The baths are kept at 41°C (106°F). The source comes out at 81°C (180°F)."],
  [
    "Can I wear a swimsuit?",
    "No. Wash first, then bathe without a swimsuit, and keep your towel out of the water.",
  ],
  [
    "What's the difference between an onsen and a sento?",
    "An onsen uses natural hot spring water full of minerals. A sento is a public bath that uses heated tap water.",
  ],
  ["When is the best time to eat crab?", "November 6 to the end of March. Right now: {crabcue}."],
  ["How do I get to Genbudo?", "About 20 minutes by bike from the station."],
  [
    "When does the ropeway close?",
    "Every 2nd and 4th Thursday (unless it's a public holiday), and sometimes in bad weather. Today: {ropecue}.",
  ],
  [
    "Can I smoke anywhere?",
    "There are no designated smoking areas. Some restaurants allow it. Please use a portable ashtray.",
  ],
  ["When do the shops close?", "Most close around 5 pm and reopen around 7 to 9 pm. Restaurants stay open."],
  ["Where can I see storks?", "Toshima wetland (by bike) or in Toyooka city."],
  [
    "What does Kinosaki mean?",
    'Ki no saki means "tip of the tree." Onsenji\'s Eleven-Headed Kannon statue is said to be carved from the tip of the same sacred tree used for the Hasedera statues in Nara and Kamakura, and the town is named after it.',
  ],
];

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmtP = (t) =>
  esc(t)
    .replace(/\*([^*]+)\*/g, '<strong class="emph">$1</strong>')
    .replace(/\s*‖\s*/g, ' <span class="pz" aria-hidden="true">‖</span> ');
const plainP = (t) =>
  String(t)
    .replace(/\*/g, "")
    .replace(/\s*‖\s*/g, " ");
const paras = (a) => (Array.isArray(a) ? a : [a]).map((p) => `<p>${esc(p)}</p>`).join("");
