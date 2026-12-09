/*
 * 8. Cues and script sheets
 *
 * What it does
 *   - In Cues view, tapping a cue opens a sheet with the full script lines it stands for, with a Play button.
 *   - cueList() matches each cue to its lines by shared words; CUEFIX forces a match where that guesses wrong.
 *   - The tour date and start time inputs on the Before the tour page.
 *
 * How to change it by hand
 *   - If a cue opens the wrong lines, add "cue text": "a few words from the right line" to CUEFIX.
 */

const STOPW = new Set(
  "the a an and or of to in is it its this that with for on at as are be by from you your we our they their there here was were has have had will can just so but not all one into out up very also about now".split(
    " "
  )
);
const toks = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, " ")
    .split(" ")
    .map((w) => w.replace(/(ies|es|s)$/, ""))
    .filter((w) => w && !STOPW.has(w) && (w.length > 2 || /\d/.test(w)));
function cueCandidates(st) {
  const out = [];
  let label = "";
  const si = STOPS.indexOf(st),
    R = (x) =>
      Array.isArray(x) ? x.map((y) => resolve(y, si)).filter((y) => y) : [resolve(x, si)].filter((y) => y);
  (st.blocks || []).forEach((b) => {
    if (b.t === "lbl") {
      label = b.x;
      return;
    }
    const tx = R(b.x);
    if (!tx.length) return;
    if (b.t === "say") tx.forEach((x) => out.push({ label: label || "Say", text: [x], t: "say" }));
    else if (b.t === "opt") out.push({ label: b.l, text: tx, t: "opt" });
    else if (b.t === "ask") out.push({ label: "Ask the group", text: tx, t: "ask" });
    else if (b.t === "story") out.push({ label: "Your story", text: tx, t: "story" });
    else if (b.t === "note") out.push({ label: b.l || "Guide note", text: tx, t: "note" });
    else if (b.t === "walk") out.push({ label: "Walk on", text: tx, t: "walk" });
  });
  return out;
}
let curCues = [];
// merge cues that open the same script lines, so nothing repeats
function cueList(st) {
  const si = STOPS.indexOf(st),
    cues = (st.id === "day" ? dayCues() : st.cues)
      .map((c) => resolve(c, si))
      .filter((c) => c && !/^Crab: ?$/.test(c));
  if (!st.blocks) return cues.map((c) => ({ text: c, target: null }));
  const out = [];
  cues.forEach((c) => {
    const t = bestFor(st, c),
      key = t ? t.label + "|" + t.text.join(" ") : c;
    const ex = out.find((o) => o.key === key);
    if (ex) ex.parts.push(c);
    else out.push({ key, parts: [c], target: t });
  });
  return out.map((o) => ({ text: o.parts.join(" · "), target: o.target }));
}
const CUEFIX = {
  "YOUR stork story": "I live in Toyooka",
  "See storks: Toshima wetland or Toyooka city": "If you'd like to see them",
  "5b Foot bath": "five free foot baths",
  "IROHA: ": "IROHA is closed on Thursdays",
  "Your picks · last questions · thank you!": "One restaurant, one cafe",
};
function bestFor(st, cue) {
  const fk = Object.keys(CUEFIX).find((k) => cue.startsWith(k));
  if (fk) {
    const f = cueCandidates(st).find((c) => c.text.join(" ").includes(CUEFIX[fk]));
    if (f) return f;
  }
  const ct = toks(cue);
  let best = null,
    bs = -1;
  cueCandidates(st).forEach((c) => {
    const tt = new Set(toks(c.label + " " + c.text.join(" ")));
    let sc = 0;
    ct.forEach((w) => {
      if (tt.has(w)) sc += /\d/.test(w) ? 2 : 1;
    });
    if (sc > bs) {
      bs = sc;
      best = c;
    }
  });
  return best;
}
const sheet = document.getElementById("cueSheet");
let sheetReturn = null,
  sheetText = "";
document.getElementById("view").addEventListener("click", (e) => {
  const li = e.target.closest("li.cue");
  if (!li || mode !== "cue") return;
  const st = STOPS[idx],
    item = curCues[+li.dataset.i],
    cue = item.text;
  let c = item.target;
  if (!c) {
    c = { label: "Cue", text: [cue] };
  }
  stopSpeech();
  sheetReturn = li;
  document.getElementById("csCue").textContent = cue;
  document.getElementById("csLabel").textContent = c.label;
  document.getElementById("csText").innerHTML = c.text.map((x) => `<p>${fmtP(x)}</p>`).join("");
  sheetText = fixSpeech(c.text.join(" ")).replace(/‖/g, ",");
  document.getElementById("csPlay").hidden = !synth;
  sheet.hidden = false;
  sheet.tabIndex = -1;
  sheet.focus();
});
document.getElementById("view").addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("li.cue")) {
    e.preventDefault();
    e.target.click();
  }
});
function closeSheet() {
  if (sheet.hidden) return;
  stopSpeech();
  sheet.hidden = true;
  if (sheetReturn) sheetReturn.focus();
}
sheet.addEventListener("click", (e) => {
  if (e.target.closest("#csPlay")) return;
  closeSheet();
});
document.getElementById("csPlay").addEventListener("click", (e) => {
  e.stopPropagation();
  if (!synth) return;
  stopSpeech();
  const u = new SpeechSynthesisUtterance(sheetText);
  setV(u);
  u.rate = rate;
  setTimeout(() => {
    try {
      synth.speak(u);
    } catch (err) {}
  }, 60);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSheet();
});

// tour date/time settings (first screen)
document.getElementById("view").addEventListener("change", (e) => {
  if (e.target.id === "tourDate" && e.target.value) {
    TOUR.date = e.target.value;
    store("kt_date", TOUR.date);
    render();
  }
  if (e.target.id === "tourStart" && e.target.value) {
    TOUR.start = e.target.value;
    store("kt_start", TOUR.start);
    render();
  }
});
document.getElementById("view").addEventListener("click", (e) => {
  if (e.target.id === "tourToday") {
    TOUR.date = todayISO();
    store("kt_date", TOUR.date);
    render();
  }
});
