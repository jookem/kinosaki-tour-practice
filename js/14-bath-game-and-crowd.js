/*
 * 14-bath-game-and-crowd.js: the bath-hopping game and live crowd levels
 *
 * What it does
 *   - Bath hopping: visitors check in at each open bath house from the AR camera (they need to be
 *     within about 60 m). The Bath hopping screen shows a stamp for each bath, and finishing all of them
 *     shows a badge with the date and the order they visited.
 *   - Crowd levels: if CROWD_URL is set (js/data/ar-extras.js), the app reads how many people are in each
 *     bath every 2 minutes and shows it in AR. With CROWD_URL empty, nothing is shown.
 *
 * How to change it by hand
 *   - Which baths count: every bath in BATHS (js/02-schedule.js) that isn't marked reno: true. When
 *     Satono-yu reopens, remove its reno flag and it joins the game.
 *   - How close you must be to check in: CHECKIN_M in ar.html.
 *   - Crowd wording and the busy thresholds: crowdWord() below (under 40% quiet, under 75% fairly busy).
 *   - Check-ins are saved on the phone only, under kt_bathgame. "Start over" in the game screen clears them.
 *   - The crowd data format the app expects is described in tools/crowd-relay/README.md.
 */

// ---------------- bath hopping ----------------
const BG = Object.assign({ done: {}, finished: 0 }, store("kt_bathgame") || {});
const bgBaths = () => Object.keys(BATHS).filter((k) => !BATHS[k].reno);
const BGL = {
  en: {
    title: "Bath hopping",
    intro:
      "Visit every open bath house and check in with the AR camera when you're there. You need to be within about 60 m.",
    of: (a, b) => `${a} of ${b} baths`,
    at: (t) => "Checked in " + t,
    not: "Not yet",
    done: "You've been to every bath!",
    order: "Your order",
    reset: "Start over",
    sure: "Clear all your check-ins?",
    openAR: "Open the AR camera",
  },
  ja: {
    title: "外湯めぐり",
    intro:
      "開いているすべての外湯をめぐり、着いたらARカメラでチェックインしましょう。約60m以内で記録できます。",
    of: (a, b) => `${b}湯中 ${a}湯`,
    at: (t) => t + " にチェックイン",
    not: "まだ",
    done: "すべての外湯をめぐりました！",
    order: "めぐった順番",
    reset: "最初からやり直す",
    sure: "チェックインの記録をすべて消しますか？",
    openAR: "ARカメラを開く",
  },
};
const bgL = () => BGL[LANG === "ja" ? "ja" : "en"];
const bgName = (k) => (LANG === "ja" ? JBATH[k] || BATHS[k].n : BATHS[k].n);
const JBATH = {
  sato: "さとの湯",
  jizo: "地蔵湯",
  yana: "柳湯",
  ichi: "一の湯",
  gosho: "御所の湯",
  manda: "まんだら湯",
  kono: "鴻の湯",
};
function bgTime(ts) {
  const d = new Date(ts);
  return d.toLocaleString(LANG === "ja" ? "ja-JP" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
function bgSave() {
  store("kt_bathgame", BG);
}
function bgCount() {
  return bgBaths().filter((k) => BG.done[k]).length;
}
function bgCheckIn(k) {
  if (!BATHS[k] || BG.done[k]) return;
  BG.done[k] = Date.now();
  if (bgBaths().every((b) => BG.done[b])) BG.finished = Date.now();
  bgSave();
  bgRender();
  sendARInfo();
}
// the game screen (opened from the Bath hopping button on the self-guided tour)
function bgRender() {
  const L = bgL(),
    list = bgBaths(),
    n = bgCount(),
    btn = document.getElementById("vBathBtn");
  if (btn) btn.querySelector("span").textContent = `♨ ${L.title} ${n}/${list.length}`;
  const box = document.getElementById("bgBody");
  if (!box) return;
  document.getElementById("bgTitle").textContent = L.title;
  const order = list.filter((k) => BG.done[k]).sort((a, b) => BG.done[a] - BG.done[b]);
  box.innerHTML =
    `<p class="where">${L.intro}</p>` +
    (BG.finished
      ? `<div class="bgbadge"><div class="bgmedal">♨</div><b>${L.done}</b><div>${new Date(BG.finished).toLocaleDateString(LANG === "ja" ? "ja-JP" : "en-US", { year: "numeric", month: "long", day: "numeric" })}</div><div class="where">${L.order}: ${order.map(bgName).join(" → ")}</div></div>`
      : `<p><b>${L.of(n, list.length)}</b></p>`) +
    `<div class="bggrid">${list
      .map(
        (k) =>
          `<div class="bgstamp${BG.done[k] ? " on" : ""}"><div class="bgring">${BG.done[k] ? "✓" : ""}</div><b>${esc(bgName(k))}</b><span>${BG.done[k] ? esc(L.at(bgTime(BG.done[k]))) : L.not}</span></div>`
      )
      .join("")}</div>` +
    `<div class="row"><button class="btn" id="bgAR">${L.openAR}</button><button class="btn" id="bgReset">${L.reset}</button></div>`;
  document.getElementById("bgAR").onclick = () => {
    document.getElementById("bathgame").hidden = true;
    openAR("");
  };
  document.getElementById("bgReset").onclick = () => {
    if (!confirm(L.sure)) return;
    BG.done = {};
    BG.finished = 0;
    bgSave();
    bgRender();
    sendARInfo();
  };
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#vBathBtn")) {
    bgRender();
    document.getElementById("bathgame").hidden = false;
  }
  if (e.target.closest("#closeBath")) document.getElementById("bathgame").hidden = true;
});
addEventListener("message", (e) => {
  if (e.data && e.data.ktar === "checkin") bgCheckIn(e.data.k);
  // the ♨ button in AR: close the camera and show the game screen
  if (e.data && e.data.ktar === "game") {
    document.getElementById("var").hidden = true;
    bgRender();
    document.getElementById("bathgame").hidden = false;
  }
});

// ---------------- crowd levels ----------------
// CROWD holds the last reading: { updated: "...", baths: { jizo: { pct, n, cap, open, msg }, ... } }
let CROWD = null;
function crowdWord(pct) {
  const ja = LANG === "ja";
  if (pct < 40) return { s: ja ? "空いています" : "Quiet", c: "ok" };
  if (pct < 75) return { s: ja ? "やや混雑" : "Fairly busy", c: "" };
  return { s: ja ? "混雑" : "Busy", c: "no" };
}
async function crowdFetch() {
  if (!CROWD_URL) return;
  try {
    const r = await fetch(CROWD_URL, { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    CROWD = await r.json();
    sendARInfo();
  } catch (e) {
    CROWD = null; // no reading: the meters hide rather than show old numbers
  }
}
crowdFetch();
setInterval(crowdFetch, 120000);

bgRender();
