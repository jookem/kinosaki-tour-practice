/*
 * 6. Guest tools
 *
 * What it does
 *   - Guest interests (Food, History, Nature...): tapping them highlights matching optional stories.
 *   - Guest notes: a box for names, home countries and ryokan, saved on the phone only.
 *   - Pace check: times the guide reading a paragraph against a target speed.
 *   - My Kinosaki: the personal checklist (items are in data/checklist.js) and the guide's name and
 *     introduction, which the script uses in the welcome.
 *
 * How to change it by hand
 *   - Edit INTS to change the interest buttons. Optional stories are tagged with these words in stops.js.
 */

const INTS = ["Food", "History", "Nature", "Shopping", "Photos", "Culture"];
let interests = [];
try {
  interests = JSON.parse(store("kt_int") || "[]") || [];
} catch (e) {
  interests = [];
}
function tagBadge(tags) {
  if (!tags || !interests.length) return "";
  const m = tags.filter((t) => interests.includes(t));
  return m.length
    ? `<span class="tag ok">For: ${esc(m.join(", "))}</span>`
    : `<span class="tag skip">Skip if short</span>`;
}
function intHTML() {
  return `<div class="box note ints"><div class="label">Guest interests (tap what they say)</div><div class="modes">${INTS.map((i) => `<button class="chipbtn intbtn" data-int="${i}" aria-pressed="${interests.includes(i)}">${i}</button>`).join("")}</div><p class="small">Options and Go deeper sections that match get a green tag on every stop. The rest say Skip if short.</p></div>`;
}
function gnotesHTML() {
  return `<div class="box note"><div class="label">Guest notes</div><textarea class="gn" rows="4" placeholder="Names, where they're from, ryokan, what they asked about, things to follow up on">${esc(store("kt_gnotes") || "")}</textarea><div class="gnrow"><button class="btn gclear">New group: clear notes and interests</button></div><p class="small">Saved on this phone only.</p></div>`;
}
document.addEventListener("click", (e) => {
  const ib = e.target.closest(".intbtn");
  if (ib) {
    const t = ib.dataset.int;
    interests = interests.includes(t) ? interests.filter((x) => x !== t) : interests.concat(t);
    store("kt_int", JSON.stringify(interests));
    document
      .querySelectorAll(`.intbtn[data-int="${t}"]`)
      .forEach((b) => b.setAttribute("aria-pressed", interests.includes(t)));
    return;
  }
  const gc = e.target.closest(".gclear");
  if (gc) {
    if (gc.dataset.armed !== "1") {
      gc.dataset.armed = "1";
      gc.textContent = "Tap again to clear";
      setTimeout(() => {
        gc.dataset.armed = "";
        gc.textContent = "New group: clear notes and interests";
      }, 3000);
      return;
    }
    store("kt_gnotes", "");
    interests = [];
    store("kt_int", "[]");
    document.querySelectorAll("textarea.gn").forEach((t) => (t.value = ""));
    document.querySelectorAll(".intbtn").forEach((b) => b.setAttribute("aria-pressed", "false"));
    gc.dataset.armed = "";
    gc.textContent = "Cleared";
  }
});
document.addEventListener("input", (e) => {
  if (e.target.matches("textarea.gn")) {
    store("kt_gnotes", e.target.value);
    document.querySelectorAll("textarea.gn").forEach((t) => {
      if (t !== e.target) t.value = e.target.value;
    });
  }
});

// ---- Pace check: tap a paragraph to start, tap again to stop ----
let pacing = false,
  paceEl = null,
  paceT0 = 0;
function paceTarget(src) {
  const w = plainP(src).split(/\s+/).filter(Boolean).length,
    pz = (src.match(/‖/g) || []).length;
  return (w / 130) * 60 + pz * 0.8;
}
document.getElementById("paceBtn").onclick = () => {
  pacing = !pacing;
  document.body.classList.toggle("pacing", pacing);
  document.getElementById("paceBtn").setAttribute("aria-pressed", pacing);
  document.getElementById("segstat").textContent = pacing
    ? "Pace check: tap a paragraph, read it out loud, tap again"
    : "Tap Play to hear it";
  if (pacing) stopSpeech();
};
document.getElementById("view").addEventListener("click", (e) => {
  if (!pacing) return;
  const el = e.target.closest(".say p.seg, .inner p.seg");
  if (!el) return;
  const old = el.querySelector(".pacebadge");
  if (paceEl === el) {
    const sec = (Date.now() - paceT0) / 1000,
      tgt = paceTarget(el.dataset.src || el.textContent),
      r = sec / tgt;
    const v =
      r < 0.85
        ? ["fast", "Too fast. Slow down and pause at ‖."]
        : r > 1.35
          ? ["", "A little slow. Fine for a story, but keep it moving."]
          : ["good", "Good pace."];
    if (old) old.remove();
    el.insertAdjacentHTML(
      "beforeend",
      `<span class="pacebadge ${v[0]}">${sec.toFixed(0)} s · target about ${tgt.toFixed(0)} s · ${v[1]}</span>`
    );
    paceEl = null;
    return;
  }
  document.querySelectorAll(".pacebadge.run").forEach((x) => x.remove());
  if (old) old.remove();
  paceEl = el;
  paceT0 = Date.now();
  el.insertAdjacentHTML(
    "beforeend",
    `<span class="pacebadge run">● Timing… tap again when you finish</span>`
  );
});

let mine = {};
try {
  mine = JSON.parse(store("kt_mine") || "{}") || {};
} catch (e) {
  mine = {};
}
let mineRef = null,
  mineSync = "Saved on this phone.",
  mineTimer = null,
  mineBusy = Promise.resolve();
function myLineHTML(keys) {
  const ks = keys.split(","),
    items = ks.map((k) => MINE.find((m) => m.k === k)).filter(Boolean);
  const have = items.filter((m) => mine[m.k] && (mine[m.k].d || mine[m.k].n));
  if (!have.length)
    return `<p class="myline">Haven't tried this yet? <button class="btn openMine2">Add it to My Kinosaki</button></p>`;
  return `<p class="myline"><b>Your line:</b> ${have.map((m) => `${mine[m.k].d ? "✓ " : ""}${esc(m.n.split(":")[0].replace(/ \(.*\)$/, ""))}${mine[m.k].n ? `: ${esc(mine[m.k].n)}` : ""}`).join("<br>")}</p>`;
}
function mineHTML() {
  const done = MINE.filter((m) => !m.noteOnly && mine[m.k] && mine[m.k].d).length,
    total = MINE.filter((m) => !m.noteOnly).length;
  const me = mine._me || {};
  let g = "",
    out = `<div class="mig">About you</div><div class="mi"><label for="meName">Your name, as you say it to guests</label><input id="meName" class="meinp" data-me="name" type="text" autocomplete="given-name" value="${esc(me.name || "")}" placeholder="e.g. Sam"><label for="meAbout">Your introduction line</label><textarea id="meAbout" class="meinp" data-me="about" rows="3" placeholder="e.g. I grew up in Osaka, but I've lived here in Toyooka for three years, and Kinosaki is my favorite place to relax.">${esc(me.about || "")}</textarea></div><p class="where">These fill in your welcome at the station.</p><p class="where"><b>${done} of ${total}</b> tried so far.</p>`;
  MINE.forEach((m) => {
    const v = mine[m.k] || {};
    if (m.g !== g) {
      g = m.g;
      out += `<div class="mig">${esc(g)}</div>`;
    }
    out += `<div class="mi${v.d ? " done" : ""}">${m.noteOnly ? `<label>${esc(m.n)}</label>` : `<label><input type="checkbox" data-k="${m.k}"${v.d ? " checked" : ""}> ${esc(m.n)}</label>`}<textarea data-k="${m.k}" rows="2" placeholder="Your line for guests: what it was like, a tip">${esc(v.n || "")}</textarea></div>`;
  });
  return out;
}
function saveMine() {
  store("kt_mine", JSON.stringify(mine));
  if (!mineRef) return;
  clearTimeout(mineTimer);
  mineTimer = setTimeout(() => {
    mineBusy = mineBusy
      .then(() => mineRef.set({ items: mine, updated: Date.now() }))
      .then(
        () => setMineSync("Saved to your account."),
        () => setMineSync("Couldn't save to your account. Saved on this phone.")
      );
  }, 800);
}
function setMineSync(t) {
  mineSync = t;
  const el = document.getElementById("mineSync");
  if (el) el.textContent = t;
}
const mineBox = document.getElementById("mine");
function openMine() {
  stopSpeech();
  document.getElementById("mineList").innerHTML = mineHTML();
  setMineSync(mineSync);
  document.getElementById("jump").hidden = true;
  mineBox.hidden = false;
}
document.getElementById("openMine").onclick = openMine;
document.addEventListener("click", (e) => {
  if (e.target.closest(".openMine2")) openMine();
});
document.getElementById("closeMine").onclick = () => {
  mineBox.hidden = true;
  rerenderKeep();
};
document.getElementById("mineList").addEventListener("change", (e) => {
  const c = e.target.closest("input[type=checkbox]");
  if (!c) return;
  const k = c.dataset.k;
  mine[k] = Object.assign({}, mine[k], { d: c.checked });
  c.closest(".mi").classList.toggle("done", c.checked);
  saveMine();
  const done = MINE.filter((m) => !m.noteOnly && mine[m.k] && mine[m.k].d).length;
  const p = document.querySelector("#mineList > p b");
  if (p) p.textContent = `${done} of ${MINE.filter((m) => !m.noteOnly).length}`;
});
document.getElementById("mineList").addEventListener("input", (e) => {
  const f = e.target.closest(".meinp");
  if (f) {
    mine._me = Object.assign({}, mine._me, { [f.dataset.me]: f.value });
    saveMine();
    return;
  }
  const t = e.target.closest("textarea");
  if (!t) return;
  mine[t.dataset.k] = Object.assign({}, mine[t.dataset.k], { n: t.value });
  saveMine();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !mineBox.hidden) {
    mineBox.hidden = true;
    rerenderKeep();
  }
});
