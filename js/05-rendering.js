/*
 * 5. Drawing the stop pages, moving between stops, and the tour clock
 *
 * What it does
 *   - HOOKS: the "memory hook" box on each stop, a short list of words to remember the stop by.
 *   - dayView(): the Before the tour page (tour date, start time, what's open today).
 *   - blockHTML() and render(): draw the current stop from data/stops.js.
 *   - Swiping, Back/Next buttons, Full script / Cues view, and the All stops list.
 *   - The tour clock (Start / Reset) and the pace bar that shows time left at each stop.
 *
 * How to change it by hand
 *   - Edit HOOKS to change a stop's memory hook.
 *   - SHOP_STOP sets which stop each shop on the Tour day page belongs to.
 */

// idx is the stop on screen; mode is Full script or Cues.
let idx = parseInt(store("kt_idx") || "0", 10);
if (!(idx >= 0 && idx < STOPS.length)) idx = 0;
let mode = store("kt_mode") === "cue" ? "cue" : "full";

const HOOKS = {
  day: {
    pic: "Sandals, food, guardian, willow, number one, shopping, palace, straw, wish, stork.",
    lines: [
      'You step off the train and get wooden sandals (1). You grab a crab and a steak (2). A lantern-shaped guardian watches over you (3). You stroll under willows to the bridge (4). A doctor yells "Number one!" from a kabuki stage (5). You buy sweets and gifts (6), visit a palace with a waterfall and rent a colorful yukata (7). A craftsman makes art from straw (8). A monk grants you one wish (9). A stork heals in the hot water while you boil an egg at the tip of a tree (10).',
    ],
  },
  welcome: {
    pic: "Sandals, food, guardian, willow, number one, shopping, palace, straw, wish, stork.",
    lines: ["That's the whole route in order, 1 to 10."],
  },
  s1: {
    pic: "Sandals on a giant ryokan doorstep.",
    lines: ["Whole town = one ryokan · 7 baths, all tattoo-friendly", '"Monk and town, 1,300 the same."'],
  },
  s2: {
    pic: "A crab and a cow sharing a table.",
    lines: ["Crab from the Sea of Japan · cow = Tajima cattle → Kobe beef"],
  },
  s3: {
    pic: "A lantern with hexagon windows, holding a child's hand.",
    lines: ["Jizo protects children → families"],
  },
  s4: {
    pic: "A willow that grows back after an earthquake, but only 3 stories tall.",
    lines: ["Willow grows fast and full → fertility", '"74 ryokans, 1925 quake."'],
  },
  s5: {
    pic: "A kabuki actor holding a #1 trophy and a cup of salt water.",
    lines: [
      "Number one student, number one driver → studies + safe driving",
      '"Straw came first (1720), then the doctor (1734)."',
    ],
  },
  s6: {
    pic: "A shopping bag full of sweets.",
    lines: ["Sweets (Minatoya), gifts (Furuya) · shops close 5, reopen 7 to 9"],
  },
  s7: {
    pic: "A royal wedding under a waterfall, with firefighters standing by.",
    lines: [
      "Palace romance, and palaces fear fire → love + fire protection",
      "Wedding guest next door in a colorful yukata (IROHA)",
    ],
  },
  s8: {
    pic: "Four craftsmen sharing one straw.",
    lines: ['"4 hands, 3rd generation."', '"Straw came first (1720), then the doctor (1734)."'],
  },
  s9: {
    pic: "A monk praying for 1,000 days, then a geyser bursting up.",
    lines: ["A monk's prayer → one wish", '"Monk and town, 1,300 the same."'],
  },
  s10: {
    pic: "A stork sitting in a hot spring next to a boiling egg, at the tip of a tree.",
    lines: [
      '"41 to soak, 81 to cook, 11 to eat."',
      "Storks mate for life → marriage + long life",
      '"Storks left in \'71, 300 came back."',
    ],
  },
  wrap: {
    pic: "The six blessings, one picture each.",
    lines: [
      "Jizo: children → families",
      "Willow: fast and full → fertility",
      "Number one: studies + safe driving",
      "Palace: love + fire protection",
      "Monk: one wish",
      "Stork: marriage + long life",
    ],
  },
};
function hookHTML(id) {
  const h = HOOKS[id];
  if (!h) return "";
  return `<div class="hook"><div class="label">Memory hook</div><p class="hookpic">${esc(h.pic)}</p>${h.lines.length ? `<ul>${h.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}</div>`;
}
function dayCues() {
  const d = tourStart(),
    i = stopIdx("welcome");
  const { open, later, closed, reno } = openSummary(d);
  return [
    `${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()} · tour ${fmtT(d)} to about ${fmtT(stopTime(stopIdx("wrap") + 1))}`,
    `Closed today: ${listJoin(closed.concat(reno.map((n) => n + " (renovation)"))) || "none"}`,
    `Open at the start: ${listJoin(open) || "none"}${later.length ? ` · ${listJoin(later.map((k) => BATHS[k].n))} from ${fmtH(BATHS[later[0]].o)}` : ""}`,
    `Crab: ${crabCue(d)}`,
    `Ropeway: ${ropeCue(d)}`,
    ...Object.keys(SHOPS)
      .filter((k) => shopState(k, stopTime(stopIdx(SHOP_STOP[k]))).st !== "open")
      .map((k) => `${SHOPS[k].n.replace(/^the /, "")}: ${shopCue(k, stopTime(stopIdx(SHOP_STOP[k])))}`),
    "Bring: maps, portable ashtray, umbrella, water",
  ];
}
const SHOP_STOP = {
  fbyana: "s4",
  fbichi: "s5",
  fbmoto: "s10",
  oke: "s2",
  mik: "s2",
  ueda: "s2",
  deli: "s2",
  cree: "s4",
  mina: "s6",
  furu: "s6",
  iroha: "s7",
  kami: "s8",
  egg: "s10",
};
function dayView() {
  const d = tourStart(),
    endT = stopTime(stopIdx("wrap") + 1);
  const bathRows = BATH_ORDER.map((k) => {
    const t = stopTime(stopIdx(BATH_STOP[k])),
      st = bathState(k, t),
      b = BATHS[k];
    const txt =
      st.st === "reno"
        ? "Closed (renovation)"
        : st.st === "off"
          ? `Closed (${DOW[d.getDay()]})`
          : st.st === "later"
            ? `Opens ${fmtH(b.o)} (to 11 pm). You arrive ${fmtClock(t)}.`
            : st.st === "open"
              ? `Open (${fmtH(b.o)} to 11 pm). You pass at ${fmtClock(t)}.`
              : "Closed for tonight";
    return [b.n, txt, st.st === "open" || st.st === "later"];
  });
  const shopRows = Object.keys(SHOPS).map((k) => {
    const t = stopTime(stopIdx(SHOP_STOP[k])),
      st = shopState(k, t);
    return [
      SHOPS[k].n.replace(/^the /, "").replace(/^./, (x) => x.toUpperCase()),
      shopCue(k, t) + ` at ${fmtClock(t)}`,
      st.st === "open",
    ];
  });
  const times = STOPS.map((s, i) => [s, i]).filter(([s]) => s.min);
  return `<div class="settings"><label for="tourDate">Tour date</label><input type="date" id="tourDate" value="${TOUR.date}"><label for="tourStart">Start time</label><input type="time" id="tourStart" value="${TOUR.start}" step="300"><button class="btn" id="tourToday">Today</button></div>
  <p class="where">${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}. The tour starts at ${fmtT(d)} and ends about ${fmtT(endT)}. Everything below, and the times on every stop, is worked out for this date and start time.</p>
  <div class="blocks">
   <div><div class="label">Bath houses on your tour</div><div class="tablewrap"><table><thead><tr><th>Bath</th><th>${DOW[d.getDay()]}, ${MON[d.getMonth()].slice(0, 3)} ${d.getDate()}</th></tr></thead><tbody>
   ${bathRows.map((r) => `<tr><td>${r[0]}</td><td class="${r[2] ? "ok" : "no"}">${r[1]}</td></tr>`).join("")}
   </tbody></table></div></div>
   <div class="box ask"><div class="label">Live bath status (always up to date)</div><p><a class="livelink" data-base="https://visitkinosaki.com/about-kinosaki/the-7-mystic-onsen/" data-hash="#congestion" href="https://visitkinosaki.com/about-kinosaki/the-7-mystic-onsen/#congestion" target="_blank" rel="noopener">Visit Kinosaki crowd status</a> · <a class="livelink" data-base="https://kinosaki-spa.gr.jp/about/spa/" data-hash="" href="https://kinosaki-spa.gr.jp/about/spa/" target="_blank" rel="noopener">Tourism Association (Japanese)</a></p></div>
   <div><div class="label">Shops when you pass</div><div class="tablewrap"><table><thead><tr><th>Shop</th><th>Status</th></tr></thead><tbody>
   ${shopRows.map((r) => `<tr><td>${r[0]}</td><td class="${r[2] ? "ok" : "no"}">${r[1]}</td></tr>`).join("")}
   </tbody></table></div></div>
   <div class="box note"><div class="label">Also today</div><ul class="plain">
    <li>Matsuba crab: ${esc(crabCue(d))}.</li>
    <li>Ropeway: ${esc(ropeCue(d))}. It closes on the 2nd and 4th Thursdays and sometimes in strong wind.</li>
    ${viewSeason(d) ? `<li>Seasonal view from the ropeway${esc(viewSeason(d))}. Check what guests will see.</li>` : ""}
    <li>Tajima weather changes fast. Bring a folding umbrella and share it as a local tip.</li></ul></div>
   <div class="box note"><div class="label">Bring</div><p>Printed walking maps, a portable ashtray, water, a folding umbrella.</p></div>
   <div><div class="label">Timing</div><div class="tablewrap"><table><thead><tr><th>Stop</th><th>Clock time</th><th>Min</th></tr></thead><tbody>
   ${times.map(([s, i]) => `<tr><td>${esc(s.title)}</td><td class="num">${atRange(i)}</td><td class="num">${s.min}</td></tr>`).join("")}
   </tbody></table></div></div>
   <p class="where">Hours come from the Kinosaki Onsen Tourism Association (baths) and Google Maps (shops). Holidays and special closures aren't included, so check the live status on the day.</p>
  </div>`;
}
function qaView() {
  return `<p class="where">Tap a question to check your answer. If you don't know something, say so and offer to find out.</p>
  <div class="qa">${QA.map((q) => `<details><summary>${esc(q[0])}</summary><div class="inner"><p class="seg">${esc(resolve(q[1], stopIdx("wrap")))}</p></div></details>`).join("")}</div>
  <div class="blocks" style="margin-top:18px">
   <div class="box note"><div class="label">Running late? Cut in this order</div><ol class="plain" style="padding-left:22px;margin:0">
    <li>Main Street options A and B (bags, Genbudo). Mention Genbudo in one line at the wrap-up.</li>
    <li>The 1920s water rule at Jizo-yu.</li>
    <li>The Onsenji option at Mandara-yu.</li>
    <li>The 共存共栄 option at the straw craft shop.</li>
    <li>The 2c Delicatessen and 7b IROHA mentions (both closed today).</li>
    <li>Shorten the stork story, but keep your personal line.</li></ol></div>
   <div class="box ask"><div class="label">Never cut</div><p>The safety notes, the Dochi Shonin legend, the fountain tasting, and which baths are open today.</p></div>
  </div>`;
}
function blockHTML(b0) {
  if (LANG === "ja" && ["lbl", "story", "note", "opt", "deep", "tell"].includes(b0.t)) {
    const tx = (x) => (Array.isArray(x) ? x.map(T) : T(x));
    b0 = Object.assign(
      {},
      b0,
      b0.t === "opt" || b0.t === "deep" ? { l: T(b0.l) } : { x: tx(b0.x), l: b0.l && T(b0.l) }
    );
  }
  const R = (x) => (Array.isArray(x) ? x.map((y) => resolve(y, idx)).filter((y) => y) : resolve(x, idx));
  const b = Object.assign({}, b0, { x: R(b0.x) });
  if (Array.isArray(b.x) && !b.x.length) return "";
  if (b.x === "") return "";
  switch (b.t) {
    case "say":
      return `<div class="say">${(Array.isArray(b.x) ? b.x : [b.x]).map((p) => `<p class="seg" data-src="${esc(p)}">${fmtP(p)}</p>`).join("")}</div>`;
    case "lbl":
      return `<div class="label" style="margin-bottom:-6px;color:var(--willow)">${esc(b.x)}</div>`;
    case "ask":
      return `<div class="box ask seg" data-say="${esc(b.x.replace(/\s*\([^)]*\)/g, ""))}"><div class="label">Ask the group</div><p>${esc(b.x)}</p></div>`;
    case "story":
      return `<div class="box story"><div class="label">Your story</div><p>${esc(b.x)}</p>${b.key ? myLineHTML(b.key) : ""}</div>`;
    case "chat":
      return `<div class="box chat"><div class="label">Walking chat (just talk, not scripted)</div><ul>${b.x.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>`;
    case "tell":
      return `<div class="box tell"><div class="label">Storytelling</div>${b.x.length > 1 ? `<ul>${b.x.map((i) => `<li>${fmtP(i)}</li>`).join("")}</ul>` : `<p style="margin:0">${fmtP(b.x[0])}</p>`}</div>`;
    case "interests":
      return intHTML();
    case "gnotes":
      return gnotesHTML();
    case "deep":
      return `<details class="deep"><summary><span class="sumt"><span class="deeptag">Go deeper</span><br>${esc(b.l)}${tagBadge(b.tags)}</span></summary><div class="inner">${b.x.map((p) => `<p class="seg" data-src="${esc(p)}">${fmtP(p)}</p>`).join("")}${b.src ? `<p class="srcs">Sources: ${b.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p>` : ""}</div></details>`;
    case "note":
      return `<div class="box note"><div class="label">${esc(b.l || "Guide note")}</div>${b.x.length > 1 ? `<ul class="plain">${b.x.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : `<p>${esc(b.x[0])}</p>`}</div>`;
    case "walk":
      return `<div class="walk seg" data-say="${esc(b.x)}"><div class="label">Walk on</div><p>"${esc(b.x)}"</p></div>`;
    case "opt":
      return `<details><summary><span class="sumt">${esc(b.l)}${tagBadge(b.tags)}</span></summary><div class="inner">${(Array.isArray(b.x) ? b.x : [b.x]).map((p) => `<p class="seg" data-src="${esc(p)}">${fmtP(p)}</p>`).join("")}</div></details>`;
  }
  return "";
}
function render() {
  const s = STOPS[idx];
  if (s.id === "day") {
    const d0 = tourStart();
    s.eyebrow = `${DOW[d0.getDay()]}, ${MON[d0.getMonth()]} ${d0.getDate()}`;
  }
  const chips = [];
  if (s.min) chips.push(`<span class="pill time">${atRange(idx)} · ${s.min} min</span>`);
  chipsFor(s, idx).forEach((c) => chips.push(`<span class="pill ${c[1] || ""}">${esc(c[0])}</span>`));
  let body;
  if (mode === "cue") {
    curCues = cueList(s);
    body = `<p class="where">Tap a cue to see the full lines.</p><ul class="cues">${curCues.map((c, i) => `<li class="cue" data-i="${i}" tabindex="0" role="button">${esc(c.text)}</li>`).join("")}</ul>`;
  } else if (s.custom === "day") body = dayView();
  else if (s.custom === "qa") body = qaView();
  else
    body = `<p class="where"><b>Where:</b> ${resolve(T(s.where), idx)}</p><div class="blocks">${s.blocks.map(blockHTML).join("")}</div>`;
  document.getElementById("view").innerHTML =
    `<div class="eyebrow">${esc(s.eyebrow)}</div><h1>${esc(s.title)}</h1>${chips.length ? `<div class="meta">${chips.join("")}</div>` : ""}${mapHTML(s.id)}${hookHTML(s.id)}${body}`;
  document.getElementById("count").textContent = `${idx + 1} / ${STOPS.length}`;
  const p = document.getElementById("prevBtn"),
    n = document.getElementById("nextBtn");
  p.disabled = idx === 0;
  n.disabled = idx === STOPS.length - 1;
  segs = buildSegs();
  seg = -1;
  updateSeg();
  const m = document.getElementById("main");
  m.style.animation = "none";
  void m.offsetWidth;
  m.style.animation = "";
  if (!render.keepScroll) window.scrollTo(0, 0);
  if (stopEnter.idx !== idx) {
    stopEnter = { idx, ms: now(), live: running };
    vibed = false;
  }
  store("kt_idx", String(idx));
  updateClock();
}
function rerenderKeep() {
  const y = window.scrollY;
  render.keepScroll = true;
  render();
  render.keepScroll = false;
  window.scrollTo(0, y);
}
function go(d) {
  const ni = idx + d;
  if (ni >= 0 && ni < STOPS.length) {
    stopSpeech();
    idx = ni;
    render();
  }
}
document.getElementById("prevBtn").onclick = () => go(-1);
document.getElementById("nextBtn").onclick = () => go(1);
function setMode(m) {
  stopSpeech();
  mode = m;
  store("kt_mode", m);
  document.getElementById("modeFull").setAttribute("aria-pressed", m === "full");
  document.getElementById("modeCue").setAttribute("aria-pressed", m === "cue");
  render();
}
document.getElementById("modeFull").onclick = () => setMode("full");
document.getElementById("modeCue").onclick = () => setMode("cue");

// swipe
let sx = null,
  sy = null;
document.getElementById("main").addEventListener(
  "touchstart",
  (e) => {
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  },
  { passive: true }
);
document.getElementById("main").addEventListener(
  "touchend",
  (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx,
      dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      go(dx < 0 ? 1 : -1);
    }
    sx = null;
  },
  { passive: true }
);
document.addEventListener("keydown", (e) => {
  if (e.target.closest && e.target.closest("summary")) return;
  if (e.key === "ArrowRight") go(1);
  if (e.key === "ArrowLeft") go(-1);
});

// jump list
const jump = document.getElementById("jump");
function openJump() {
  document.getElementById("jlist").innerHTML = STOPS.map(
    (s, i) =>
      `<button class="jitem" data-i="${i}" aria-current="${i === idx}"><span class="n">${esc(s.eyebrow.replace("Stops ", "").replace("Stop ", ""))}</span><span class="t">${esc(s.title)}</span><span class="m">${s.by || ""}</span></button>`
  ).join("");
  document.getElementById("jextra").innerHTML = intHTML() + gnotesHTML();
  jump.hidden = false;
}
document.getElementById("openJump").onclick = openJump;
document.getElementById("closeJump").onclick = () => {
  jump.hidden = true;
};
document.getElementById("jlist").addEventListener("click", (e) => {
  const b = e.target.closest(".jitem");
  if (!b) return;
  idx = +b.dataset.i;
  jump.hidden = true;
  render();
});

// tour clock
let elapsed = parseInt(store("kt_elapsed") || "0", 10) || 0,
  running = false,
  t0 = 0,
  timer = null,
  lock = null;
const fmt = (ms) => {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    ss = s % 60;
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`
    : `${m}:${String(ss).padStart(2, "0")}`;
};
const byMs = (b) => {
  const [h, m] = b.split(":").map(Number);
  return (h * 60 + m) * 60000;
};
function now() {
  return running ? elapsed + (Date.now() - t0) : elapsed;
}
function updateClock() {
  const el = document.getElementById("clock"),
    ms = now();
  el.textContent = fmt(ms);
  const s = STOPS[idx];
  el.classList.toggle("over", !!(s.by && ms > 0 && ms > byMs(s.by)));
  if (typeof updatePace === "function") updatePace();
}
async function wake(on) {
  try {
    if (on && navigator.wakeLock) {
      lock = await navigator.wakeLock.request("screen");
    } else if (lock) {
      await lock.release();
      lock = null;
    }
  } catch (e) {}
}
document.getElementById("startBtn").onclick = () => {
  const b = document.getElementById("startBtn");
  if (running) {
    elapsed = now();
    running = false;
    clearInterval(timer);
    b.innerHTML = ICON.play;
    b.setAttribute("aria-label", "Start tour clock");
    b.title = "Start";
    store("kt_elapsed", String(elapsed));
    wake(false);
  } else {
    t0 = Date.now();
    running = true;
    if (stopEnter.idx === idx && !stopEnter.live) {
      stopEnter = { idx, ms: elapsed, live: true };
      vibed = false;
    }
    timer = setInterval(() => {
      updateClock();
    }, 500);
    b.innerHTML = ICON.pause;
    b.setAttribute("aria-label", "Pause tour clock");
    b.title = "Pause";
    wake(true);
  }
  updateClock();
};
document.getElementById("resetBtn").onclick = () => {
  elapsed = 0;
  if (running) {
    t0 = Date.now();
  }
  store("kt_elapsed", "0");
  stopEnter = { idx, ms: 0 };
  vibed = false;
  updateClock();
};
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && running) wake(true);
});

// ---- Pace bar: time left at this stop, from the tour clock and each stop's "by" target ----
function updatePace() {
  const el = document.getElementById("paceBar");
  if (!el) return;
  const s = STOPS[idx],
    ms = now();
  if (!s.by || !(running || ms > 0)) {
    el.hidden = true;
    return;
  }
  const end = byMs(s.by),
    left = end - ms,
    inStop = Math.max(0, ms - stopEnter.ms),
    plan = end - s.min * 60000,
    late = stopEnter.ms - plan;
  el.hidden = false;
  el.className = "pacebar " + (left < 0 ? "over" : left < 60000 ? "warn" : "ok");
  const arr = !stopEnter.live
    ? ""
    : Math.abs(late) < 60000
      ? "on schedule"
      : late > 0
        ? `arrived ${Math.round(late / 60000)} min behind`
        : `arrived ${Math.round(-late / 60000)} min ahead`;
  el.innerHTML = `<span>This stop ${fmt(inStop)} / ${s.min} min${arr ? ` · ${arr}` : ""}</span><b>${left >= 0 ? `${fmt(left)} left` : `${fmt(-left)} over`}</b>`;
  if (running && left > 0 && left < 60000 && !vibed) {
    vibed = true;
    try {
      navigator.vibrate && navigator.vibrate([200, 100, 200]);
    } catch (e) {}
  }
}
