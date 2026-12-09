/*
 * 13. Flashcards with spaced repetition (works like Anki)
 *
 * What it does
 *   - Two decks from data/flashcards.js: Vocabulary and Tour facts. Each keeps its own progress in "kt_srs".
 *   - Show answer, then rate Again / Hard / Good / Easy. Each button shows when the card will come back.
 *   - Scheduling (srsPlan): new cards go through short steps (1 and 10 minutes), then come back after
 *     1 day, and the gap grows each time you get them right (ease starts at 2.5). Missed cards come back soon.
 *   - The study day starts at 4 am. New cards per day can be 5, 10, 15 or 20.
 *   - In Japanese mode the Vocabulary cards flip: English on the front, Japanese and reading on the back.
 *
 * How to change it by hand
 *   - STEPS sets the learning steps. The numbers in srsPlan() set how fast the gaps grow.
 *   - Cards themselves are in data/flashcards.js.
 */

let VOCAB = DECKS.vocab;
Object.assign(JA, {
  Flashcards: "フラッシュカード",
  Vocabulary: "単語",
  "Tour facts": "ツアーの知識",
  Deck: "デッキ",
  "Vocabulary practice": "単語練習",
  Vocabulary: "単語",
  "Show answer": "答えを見る",
  Again: "もう一度",
  Hard: "難しい",
  Good: "正解",
  Easy: "簡単",
  "All sections": "全セクション",
  "New cards per day": "1日の新しいカード",
  Section: "セクション",
  "Reset progress": "進み具合をリセット",
  "Tap again to reset": "もう一度押すとリセット",
  "Due now": "復習",
  "New today": "今日の新規",
  Learned: "覚えた",
  "Done for now!": "今はここまで！",
  "Hear it": "発音を聞く",
  Close: "閉じる",
  "Come back later for your next reviews.": "次の復習はしばらく後です。",
  "Study more new cards": "新しいカードをもっと学ぶ",
  "Next card in": "次のカードまで",
});
const SRS_KEY = "kt_srs";
let srs = (() => {
  try {
    return JSON.parse(store(SRS_KEY) || "{}") || {};
  } catch (e) {
    return {};
  }
})();
// one saved state per deck (vocabulary, tour facts); new cards per day is shared
if (srs.c && !srs.d) {
  srs = {
    d: {
      vocab: {
        c: srs.c,
        sec: srs.sec || "",
        day: srs.day || "",
        newToday: srs.newToday || 0,
        extra: srs.extra || 0,
      },
    },
    newPerDay: srs.newPerDay || 10,
    deck: "vocab",
  };
}
srs.d = srs.d || {};
srs.newPerDay = srs.newPerDay || 10;
srs.deck = srs.deck || "vocab";
let D = null;
function useDeck(k) {
  srs.deck = k;
  VOCAB = DECKS[k];
  D = srs.d[k] = srs.d[k] || { c: {}, sec: "", day: "", newToday: 0, extra: 0 };
}
useDeck(srs.deck);
const MIN = 60000,
  DAY = 86400000,
  STEPS = [1 * MIN, 10 * MIN];
function srsSave() {
  store(SRS_KEY, JSON.stringify(srs));
}
function srsToday() {
  const d = new Date();
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
} // the study day rolls over at 4 am, like Anki
function srsRoll() {
  const t = srsToday();
  if (D.day !== t) {
    D.day = t;
    D.newToday = 0;
    D.extra = 0;
    srsSave();
  }
}
function inSec(i) {
  return !D.sec || VOCAB[i].tag === D.sec;
}
function srsQueue() {
  srsRoll();
  const now = Date.now(),
    learn = [],
    rev = [],
    fresh = [];
  VOCAB.forEach((v, i) => {
    if (!inSec(i)) return;
    const c = D.c[i];
    if (!c) {
      fresh.push(i);
      return;
    }
    if (c.due <= now) (c.st === "review" ? rev : learn).push(i);
  });
  learn.sort((a, b) => D.c[a].due - D.c[b].due);
  rev.sort((a, b) => D.c[a].due - D.c[b].due);
  const newLeft = Math.max(0, srs.newPerDay + D.extra - D.newToday);
  return { learn, rev, fresh: fresh.slice(0, newLeft), newLeft, freshAll: fresh.length };
}
function srsNext() {
  const q = srsQueue();
  if (q.learn.length) return q.learn[0];
  if (q.rev.length) return q.rev[0];
  if (q.fresh.length) return q.fresh[0];
  return null;
}
// scheduling: learning steps 1 min and 10 min, then days that grow with each review (ease starts at 2.5)
function srsPlan(i, grade) {
  const c = D.c[i] || { st: "new", step: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 },
    n = { ...c },
    now = Date.now();
  if (c.st !== "review") {
    if (grade === 1) {
      n.step = 0;
      n.st = "learn";
      n.due = now + STEPS[0];
    } else if (grade === 2) {
      n.st = "learn";
      n.due = now + (c.step === 0 ? 6 * MIN : STEPS[c.step]);
    } else if (grade === 3) {
      if (c.step + 1 < STEPS.length && c.st !== "relearn") {
        n.step = c.step + 1;
        n.st = "learn";
        n.due = now + STEPS[n.step];
      } else {
        n.st = "review";
        n.ivl = c.st === "relearn" ? Math.max(1, c.ivl) : 1;
        n.due = now + n.ivl * DAY;
      }
    } else {
      n.st = "review";
      n.ivl = c.st === "relearn" ? Math.max(2, c.ivl * 1.5) : 4;
      n.due = now + n.ivl * DAY;
    }
  } else {
    if (grade === 1) {
      n.lapses = (c.lapses || 0) + 1;
      n.ease = Math.max(1.3, c.ease - 0.2);
      n.ivl = Math.max(1, Math.round(c.ivl * 0.5));
      n.st = "relearn";
      n.step = 0;
      n.due = now + 10 * MIN;
    } else if (grade === 2) {
      n.ease = Math.max(1.3, c.ease - 0.15);
      n.ivl = Math.max(c.ivl + 1, Math.round(c.ivl * 1.2));
      n.due = now + n.ivl * DAY;
    } else if (grade === 3) {
      n.ivl = Math.max(c.ivl + 1, Math.round(c.ivl * c.ease));
      n.due = now + n.ivl * DAY;
    } else {
      n.ease = c.ease + 0.15;
      n.ivl = Math.max(c.ivl + 2, Math.round(c.ivl * c.ease * 1.3));
      n.due = now + n.ivl * DAY;
    }
  }
  n.reps = (c.reps || 0) + 1;
  return n;
}
function srsLabel(i, g) {
  const ms = srsPlan(i, g).due - Date.now();
  if (ms < 60 * MIN) return Math.max(1, Math.round(ms / MIN)) + (LANG === "ja" ? "分" : "m");
  if (ms < DAY) return Math.round(ms / (60 * MIN)) + (LANG === "ja" ? "時間" : "h");
  const d = ms / DAY;
  return d < 30
    ? Math.round(d) + (LANG === "ja" ? "日" : "d")
    : (d / 30).toFixed(1) + (LANG === "ja" ? "か月" : "mo");
}
let srsCur = null,
  srsShown = false;
function srsBtns() {
  return `<div class="vbtns" id="srsShow"><button class="btn vshow" id="srsShowBtn">${T("Show answer")}</button></div>
    <div class="vbtns" id="srsGrade" hidden>${[
      [1, "Again", "again"],
      [2, "Hard", "hard"],
      [3, "Good", "good"],
      [4, "Easy", "easy"],
    ]
      .map(
        ([g, l, c]) =>
          `<button class="btn vg ${c}" data-g="${g}"><small>${srsLabel(srsCur, g)}</small>${T(l)}</button>`
      )
      .join("")}</div>`;
}
function srsSpeak(text, lang) {
  if (!synth) return;
  stopSpeech();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const vs = synth.getVoices();
  const v =
    lang === "ja-JP"
      ? vs.find((v) => /^ja/i.test(v.lang) && /Kyoko|O-ren|Google|Nanami|Haruka/i.test(v.name)) ||
        vs.find((v) => /^ja/i.test(v.lang))
      : voice;
  if (v) u.voice = v;
  u.rate = Math.min(1, rate);
  try {
    synth.speak(u);
  } catch (e) {}
}
function srsStats() {
  const q = srsQueue(),
    learned = VOCAB.filter((v, i) => inSec(i) && D.c[i] && D.c[i].st === "review").length,
    total = VOCAB.filter((v, i) => inSec(i)).length;
  return `<span><b>${q.learn.length + q.rev.length}</b> ${T("Due now")}</span><span><b>${Math.min(q.newLeft, q.freshAll)}</b> ${T("New today")}</span><span><b>${learned}</b>/${total} ${T("Learned")}</span>`;
}
function srsRender() {
  const el = document.getElementById("srsBody");
  document.getElementById("srsStats").innerHTML = srsStats();
  srsCur = srsNext();
  srsShown = false;
  if (srsCur === null) {
    const q = srsQueue(),
      soon = Object.entries(D.c)
        .filter(([i, c]) => inSec(+i) && c.st !== "review" && c.due > Date.now())
        .map(([i, c]) => c.due)
        .sort((a, b) => a - b)[0];
    el.innerHTML = `<div class="vcard done"><div class="vfront">${T("Done for now!")}</div><p class="where">${soon ? `${T("Next card in")} ${Math.ceil((soon - Date.now()) / MIN)}${LANG === "ja" ? "分" : " min"}` : T("Come back later for your next reviews.")}</p>
      ${q.freshAll ? `<button class="btn" id="srsMore">${T("Study more new cards")} (+5)</button>` : ""}</div>`;
    const m = document.getElementById("srsMore");
    if (m)
      m.onclick = () => {
        D.extra += 5;
        srsSave();
        srsRender();
      };
    if (soon)
      setTimeout(
        () => {
          if (!document.getElementById("srs").hidden && srsCur === null) srsRender();
        },
        Math.min(soon - Date.now() + 500, 10 * MIN)
      );
    return;
  }
  const v = VOCAB[srsCur],
    ja = LANG === "ja" && srs.deck === "vocab",
    isNew = !D.c[srsCur];
  if (srs.deck === "facts") {
    const im = (h) => (h || "").replace(/src="kt_/g, 'src="img/kt_');
    el.innerHTML =
      `<div class="vcard"><div class="vsec">${esc(v.stop)}${isNew ? ` · <span class="vnew">NEW</span>` : ""}</div>${v.fi ? `<div class="vimg">${im(v.fi)}</div>` : ""}<div class="vq">${v.q}</div>
      <div class="vback" id="srsBack" hidden><hr><div class="va">${v.a}</div>${v.x ? `<div class="vex">${v.x}</div>` : ""}${v.bi ? `<div class="vimg">${im(v.bi)}</div>` : ""}</div>
      <button class="btn vhear" id="srsHear">🔊 ${T("Hear it")}</button></div>` + srsBtns();
    document.getElementById("srsShowBtn").onclick = srsReveal;
    document.querySelectorAll("#srsGrade .vg").forEach((b) => (b.onclick = () => srsGrade(+b.dataset.g)));
    const plain = (h) =>
      h
        .replace(/<br\s*\/?>/g, ". ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "and");
    document.getElementById("srsHear").onclick = () => {
      stopSpeech();
      const u = new SpeechSynthesisUtterance(plain(srsShown ? v.a : v.q));
      setV(u);
      u.rate = rate;
      try {
        synth.speak(u);
      } catch (e) {}
    };
    return;
  }
  const front = ja ? `<div class="ven">${v.en}</div>` : `<div class="vja">${v.ja}</div>`;
  const back = ja
    ? `<div class="vja">${v.ja}</div>${v.rd ? `<div class="vrd">${v.rd}</div>` : ""}`
    : `${v.rd ? `<div class="vrd">${v.rd}</div>` : ""}<div class="ven">${v.en}</div>`;
  el.innerHTML =
    `<div class="vcard"><div class="vsec">${esc(v.sec)}${isNew ? ` · <span class="vnew">NEW</span>` : ""}</div><div class="vfront">${front}</div>
    <div class="vback" id="srsBack" hidden><hr>${back}${v.ex ? `<div class="vex">${v.ex}</div>` : ""}</div>
    <button class="btn vhear" id="srsHear">🔊 ${T("Hear it")}</button></div>
` + srsBtns();
  document.getElementById("srsShowBtn").onclick = srsReveal;
  document.getElementById("srsHear").onclick = () => {
    if (ja && !srsShown) srsSpeak(v.en.replace(/<[^>]+>/g, " "), "en-US");
    else srsSpeak((v.rd || v.ja).replace(/<[^>]+>/g, " ").replace(/／.*$/, ""), "ja-JP");
  };
  document.querySelectorAll("#srsGrade .vg").forEach((b) => (b.onclick = () => srsGrade(+b.dataset.g)));
}
function srsReveal() {
  if (srsCur === null || srsShown) return;
  srsShown = true;
  document.getElementById("srsBack").hidden = false;
  document.getElementById("srsShow").hidden = true;
  document.getElementById("srsGrade").hidden = false;
}
function srsGrade(g) {
  if (srsCur === null || !srsShown) return;
  if (!D.c[srsCur]) D.newToday++;
  D.c[srsCur] = srsPlan(srsCur, g);
  srsSave();
  srsRender();
}
function openSrs() {
  document.getElementById("jump").hidden = true;
  const s = document.getElementById("srs");
  s.hidden = false;
  document
    .querySelectorAll("#srsDeck .chipbtn")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.d === srs.deck));
  const secs = [...new Map(VOCAB.map((v) => [v.tag, v.sec || v.stop])).entries()];
  document.getElementById("srsSec").innerHTML =
    `<option value="">${T("All sections")}</option>` +
    secs.map(([t, n]) => `<option value="${t}"${D.sec === t ? " selected" : ""}>${esc(n)}</option>`).join("");
  document
    .querySelectorAll("#srsNew .chipbtn")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.n === srs.newPerDay));
  srsRender();
}
(function initSrs() {
  const hub = document.querySelector("#jump .hubbtns");
  if (hub) {
    const b = document.createElement("button");
    b.className = "btn";
    b.id = "openSrs";
    b.textContent = T("Flashcards");
    b.onclick = openSrs;
    hub.appendChild(b);
  }
  document.getElementById("closeSrs").onclick = () => {
    stopSpeech();
    document.getElementById("srs").hidden = true;
  };
  document.querySelectorAll("#srsDeck .chipbtn").forEach(
    (b) =>
      (b.onclick = () => {
        stopSpeech();
        useDeck(b.dataset.d);
        srsSave();
        openSrs();
      })
  );
  document.getElementById("srsSec").onchange = (e) => {
    D.sec = e.target.value;
    srsSave();
    srsRender();
  };
  document.querySelectorAll("#srsNew .chipbtn").forEach(
    (b) =>
      (b.onclick = () => {
        srs.newPerDay = +b.dataset.n;
        srsSave();
        document.querySelectorAll("#srsNew .chipbtn").forEach((x) => x.setAttribute("aria-pressed", x === b));
        srsRender();
      })
  );
  let arm = false;
  document.getElementById("srsReset").onclick = (e) => {
    const b = e.currentTarget;
    if (!arm) {
      arm = true;
      b.textContent = T("Tap again to reset");
      setTimeout(() => {
        arm = false;
        b.textContent = T("Reset progress");
      }, 4000);
      return;
    }
    srs.d[srs.deck] = { c: {}, sec: D.sec, day: "", newToday: 0, extra: 0 };
    useDeck(srs.deck);
    srsSave();
    arm = false;
    b.textContent = T("Reset progress");
    srsRender();
  };
  document.addEventListener("keydown", (e) => {
    if (document.getElementById("srs").hidden) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      srsShown ? srsGrade(3) : srsReveal();
    } else if (srsShown && /^[1-4]$/.test(e.key)) srsGrade(+e.key);
  });
  document.getElementById("srsBody").addEventListener("click", (e) => {
    if (!srsShown && e.target.closest(".vcard") && !e.target.closest("button")) srsReveal();
  });
})();

if (LANG === "ja") startJA();
