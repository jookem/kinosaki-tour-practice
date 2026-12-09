/*
 * 1. Language and saved settings
 *
 * What it does
 *   - store(): reads and saves settings in the phone's browser storage (all keys start with "kt_").
 *   - LANG: "en" or "ja", from Settings > Language.
 *   - T("text"): returns the Japanese for a piece of interface text (from data/translations.js).
 *   - Day names, month names, directions and clock times in Japanese (DJ, MJ, DIRJ, jt).
 *   - JA_PAT: translations for text that has numbers in it, like "3 min left".
 *   - startJA(): translates the page as it changes, but leaves the English tour script alone (JA_EX).
 *
 * How to change it by hand
 *   - Most wording changes belong in data/translations.js.
 *   - To translate a new sentence pattern with a number in it, add a [pattern, replacement] pair to JA_PAT.
 */

let LANG = (function () {
  try {
    return localStorage.getItem("kt_lang") || "en";
  } catch (e) {
    return "en";
  }
})();

// store(key) reads and store(key, value) saves a setting in the phone's browser storage.
function store(k, v) {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch (e) {
    return null;
  }
}

// ---- Language: Japanese interface + guide notes (the tour script stays English) ----
const DJ = {
  Sunday: "日",
  Monday: "月",
  Tuesday: "火",
  Wednesday: "水",
  Thursday: "木",
  Friday: "金",
  Saturday: "土",
};
const MJ = {
  January: 1,
  February: 2,
  March: 3,
  April: 4,
  May: 5,
  June: 6,
  July: 7,
  August: 8,
  September: 9,
  October: 10,
  November: 11,
  December: 12,
  Jan: 1,
  Feb: 2,
  Mar: 3,
  Apr: 4,
  Jun: 6,
  Jul: 7,
  Aug: 8,
  Sep: 9,
  Oct: 10,
  Nov: 11,
  Dec: 12,
};
const DIRJ = {
  north: "北",
  south: "南",
  east: "東",
  west: "西",
  northeast: "北東",
  northwest: "北西",
  southeast: "南東",
  southwest: "南西",
};
function T(s) {
  return LANG === "ja" && typeof s === "string" && JA[s] ? JA[s] : s;
}
function clk(t) {
  const m = String(t).match(/^(\d{1,2}):(\d\d)$/);
  if (!m) return t;
  let h = +m[1];
  if (h >= 1 && h <= 8) h += 12;
  return `${h}:${m[2]}`;
}
function jt(s) {
  s = String(s).replace(/\b(\d{1,2}):(\d\d) to (\d{1,2})(:\d\d)? (am|pm)\b/g, (m, h1, m1, h2, m2, ap) => {
    h1 = +h1;
    h2 = +h2;
    const pm1 = ap === "pm" && (h2 === 12 ? h1 === 12 : h1 <= h2);
    return `${(h1 % 12) + (pm1 ? 12 : 0)}:${m1} to ${(h2 % 12) + (ap === "pm" ? 12 : 0)}${m2 || ":00"}`;
  });
  s = s.replace(
    /\b(\d{1,2})(?::(\d\d))? ?(am|pm)\b/g,
    (m, h, mm, ap) => `${(+h % 12) + (ap === "pm" ? 12 : 0)}:${mm || "00"}`
  );
  return s
    .replace(/ to /g, "〜")
    .replace(/(\d+)(st|nd|rd|th) Thursday/g, "第$1木曜")
    .replace(/\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b/g, (m, d) => DJ[d] + "曜");
}
function cueJ(c) {
  let m;
  if ((m = c.match(/^open now until (.+)$/))) return `営業中(${jt(m[1])}まで)`;
  if ((m = c.match(/^open now$/))) return "営業中";
  if ((m = c.match(/^on break, opens (.+)$/))) return `休憩中(${jt(m[1])}から)`;
  if ((m = c.match(/^opens (.+?)( today)?$/))) return `${jt(m[1])}開店`;
  if ((m = c.match(/^CLOSED today \((.+)\)$/i))) return `本日休み(${jt(m[1])})`;
  if (/^closed for today$/i.test(c)) return "本日の営業終了";
  if (/^closed for tonight$/i.test(c)) return "今夜は終了";
  if (/^closed \(renovation\)$/i.test(c)) return "休業(改修工事)";
  if ((m = c.match(/^closed \((.+)\)$/i))) return `休み(${jt(m[1])})`;
  if (/^in season NOW$/.test(c)) return "今がシーズン";
  if ((m = c.match(/^season opens TOMORROW, Nov 6$/))) return "明日11月6日解禁";
  if ((m = c.match(/^season opens Nov 6 \((\d+) days\)$/))) return `11月6日解禁(あと${m[1]}日)`;
  if (c === "running today") return "本日運行";
  if ((m = c.match(/^stopped for today/))) return "本日の運行終了(17時ごろまで)";
  return null;
}
function dateJ(s) {
  const m = s.match(/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), (\w+) (\d+)$/);
  return m && MJ[m[2]] ? `${MJ[m[2]]}月${m[3]}日(${DJ[m[1]]})` : null;
}
const JA_PAT = [
  [
    /^(\d+) (sentences|parts) · tap Play$/,
    (n, u) => `${n}${u === "sentences" ? "文" : "パート"} · 再生をタップ`,
  ],
  [/^(Sentence|Part) (\d+) of (\d+)$/, (u, a, b) => `${u === "Sentence" ? "文" : "パート"} ${a} / ${b}`],
  [/^Speed ([\d.]+)x$/, (a) => `速度 ${a}x`],
  [/^Next stop$/, () => "次のストップ"],
  [/^Next$/, () => "次へ"],
  [/^Walk to (.+)$/, (a) => `${a} へ移動`],
  [
    /^(.+?), about (\d+) m (\w+) \((\d+) min walk\)\.?$/,
    (a, b, c, d) => `${a}:${DIRJ[c] || c}へ約${b}m(徒歩約${d}分)`,
  ],
  [/^(\d{1,2}:\d\d to .+) · (\d+) min$/, (a, b) => `${jt(a)} · ${b}分`],
  [/^(\d{1,2}:\d\d to \d{1,2}(?::\d\d)? [ap]m)$/, (a) => jt(a)],
  [/^(\w+, \w+ \d+)$/, (a) => dateJ(a)],
  [
    /^(\w+), (\w+) (\d+)\. The tour starts at (.+?) and ends about (.+?)\. Everything below.*$/,
    (d, mo, n, a, b) =>
      `${dateJ(`${d}, ${mo} ${n}`)}。ツアーは${jt(a)}開始、${jt(b)}ごろ終了。以下の内容と各ストップの時刻は、この日付と開始時刻で計算している。`,
  ],
  [
    /^(\w+), (\w+) (\d+) · tour (.+?) to about (.+)$/,
    (d, mo, n, a, b) => `${dateJ(`${d}, ${mo} ${n}`)} · ツアー ${jt(a)}〜${jt(b)}ごろ`,
  ],
  [
    /^Open \((.+?) to 11 pm\)\. You pass at (\d+:\d\d)\.$/,
    (a, b) => `営業中(${jt(a)}〜23:00)。${clk(b)}に通過。`,
  ],
  [
    /^Opens (.+?) \(to 11 pm\)\. You arrive (\d+:\d\d)\.$/,
    (a, b) => `${jt(a)}開店(〜23:00)。${clk(b)}に到着。`,
  ],
  [/^Closed \((\w+)\)$/, (a) => `定休日(${jt(a)})`],
  [
    /^(.+) at (\d{1,2}:\d\d)$/,
    (a, b) => {
      const c = cueJ(a);
      return c ? `${clk(b)}時点:${c}` : null;
    },
  ],
  [
    /^Matsuba crab: (.+)\.$/,
    (a) => {
      const c = cueJ(a);
      return c ? `松葉ガニ:${c}。` : null;
    },
  ],
  [
    /^Ropeway: (.+)\. It closes on the 2nd and 4th Thursdays and sometimes in strong wind\.$/,
    (a) => {
      const c = cueJ(a) || jt(a);
      return `ロープウェイ:${c}。第2・第4木曜と強風時は運休。`;
    },
  ],
  [/^Crab season opens tomorrow$/, () => "カニ漁は明日解禁"],
  [/^Crab season opens Nov 6$/, () => "カニ漁は11月6日解禁"],
  [/^Open now · until (.+)$/, (a) => `営業中 · ${jt(a)}まで`],
  [/^Closed now · opens (.+)$/, (a) => `閉店中 · ${jt(a)}開店`],
  [/^Opens (.+?)( today)?$/, (a) => `${jt(a)}開店`],
  [/^Closed today \((\w+)\)$/, (a) => `本日定休(${jt(a)})`],
  [/^Today: (.+)$/, (a) => `本日:${T(a) !== a ? T(a) : jt(a).replace(/, /g, "、")}`],
  [
    /^(.+?)(?: · (¥+))? · (?:near (.+)|outside town) · ([\d.]+ k?m) from here$/,
    (k, y, n, d) =>
      [T(k), y, n ? `${n} 付近` : "町の外", `ここから${d.replace(" ", "")}`].filter(Boolean).join(" · "),
  ],
  [
    /^Sorted by distance from (.+?): (.+)\. Open\/closed is for right now\.$/,
    (a, b) => `${T(a) !== a ? T(a) : trText(a)}「${T(b)}」からの距離順。営業状況は現在の時点。`,
  ],
  [/^Stop (\d+)$/, (a) => `ストップ${a}`],
  [
    /^This stop (.+) \/ (\d+) min(?: · (.+))?$/,
    (a, b, c) =>
      `このストップ ${a} / ${b}分${c ? " · " + (c === "on schedule" ? "予定どおり" : c.replace(/^arrived (\d+) min behind$/, "$1分遅れで到着").replace(/^arrived (\d+) min ahead$/, "$1分早く到着")) : ""}`,
  ],
  [/^(.+) left$/, (a) => `残り ${a}`],
  [/^(.+) over$/, (a) => `${a} 超過`],
  [/^(.+?) (open now · until .+)$/, (a, b) => `${a} 営業中 · ${jt(b.replace(/^open now · until /, ""))}まで`],
  [
    /^(.+?) ((?:open now until|on break, opens|opens|CLOSED today|closed for today|closed for tonight|closed) ?.*)$/,
    (a, b) => {
      const c = cueJ(b);
      return c ? `${a} ${c}` : null;
    },
  ],
];
function trText(s) {
  if (JA[s]) return JA[s];
  for (const [re, f] of JA_PAT) {
    const m = s.match(re);
    if (m) {
      const r = f(...m.slice(1));
      if (r) return r;
    }
  }
  return s;
}
const JA_EX =
  ".townmap svg,.say,.seg,.walk p,.ask p,.tell li,.tell p,.chat li,details .inner,.sheettext,#csText,.cuecopy,.cue,.lkname,.qa summary,.sublink.copytel,textarea,script,style,#count,#clock,.mapzoom svg";
function trNode(n) {
  const v = n.nodeValue,
    t = v.trim();
  if (!t || /^[\d\s:/.·]+$/.test(t)) return;
  const el = n.parentElement;
  if (!el || el.closest(JA_EX)) return;
  const r = trText(t);
  if (r !== t) n.nodeValue = v.replace(t, r);
}
function trAttrs(el) {
  ["title", "aria-label", "placeholder"].forEach((a) => {
    const v = el.getAttribute(a);
    if (!v) return;
    let r = JA["@" + v];
    if (!r) {
      const m = v.match(/^Enlarge photo: (.+)$/);
      if (m) r = `写真を拡大:${T(m[1])}`;
    }
    if (r && r !== v) el.setAttribute(a, r);
  });
}
function trTree(root) {
  if (root.nodeType === 3) {
    trNode(root);
    return;
  }
  if (root.nodeType !== 1) return;
  if (root.matches && root.matches("[title],[aria-label],[placeholder]")) trAttrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  const ns = [];
  while ((n = w.nextNode())) ns.push(n);
  ns.forEach(trNode);
  root.querySelectorAll("[title],[aria-label],[placeholder]").forEach(trAttrs);
}
function startJA() {
  document.documentElement.lang = "ja";
  document.title = JA["Kinosaki Tour Practice"];
  trTree(document.body);
  new MutationObserver((ms) => {
    ms.forEach((m) => {
      if (m.type === "characterData") trNode(m.target);
      else if (m.type === "attributes") trAttrs(m.target);
      else m.addedNodes.forEach(trTree);
    });
  }).observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["title", "aria-label", "placeholder"],
  });
}

let stopEnter = { idx: null, ms: 0 },
  vibed = false;
