/*
 * 7. Read aloud
 *
 * What it does
 *   - Reads the script aloud with the phone's built-in voices, sentence by sentence or paragraph by paragraph.
 *   - FIX: corrects words the voices mispronounce (for example 共存共栄 is read as "kyouzon kyouei").
 *   - enVoices(): the English voices offered in Settings. BADV hides voices we don't want to offer.
 *   - Headset and lock-screen buttons (play, next, back) through the Media Session, using silence.wav.
 *   - Reading speed (RATES) and the sentence-by-sentence switch.
 *
 * How to change it by hand
 *   - To fix a pronunciation, add [/word/g, "how to say it"] to FIX.
 *   - To hide more voices, add part of their name or language code to BADV (for example en-ZA).
 *   - PAUSE_MS is the pause, in milliseconds, at each ‖ mark in the script.
 */

// Uses the phone's built-in voices. FIX corrects words the voices mispronounce.
// enVoices() lists the English voices offered in Settings; setV() applies the chosen voice to a line.
let bySentence = store("kt_sent") !== "0";
let segs = [],
  seg = -1,
  rate = parseFloat(store("kt_rate") || "0.9") || 0.9,
  voice = null;
const synth = window.speechSynthesis;
const FIX = [
  [/共存共栄/g, "kyouzon kyouei"],
  [/蔵/g, "kura"],
  [/°C/g, " degrees Celsius"],
  [/°F/g, " degrees Fahrenheit"],
  [/~/g, "about "],
  [/·/g, ". "],
  [/→/g, ", then "],
  [/Nov /g, "November "],
  [/yrs/g, "years"],
  [/1M/g, "1 point 6 million"],
];
function rawText(el) {
  let t = el.dataset.say || el.dataset.src;
  if (!t) {
    t = el.textContent.replace(/\s+/g, " ").trim();
    if (el.dataset.sayLabel) {
      t = el.dataset.sayLabel + ". " + t.slice(el.dataset.sayLabel.length).trim();
    }
  }
  return t;
}
function fixSpeech(t) {
  t = t.replace(/\s*\[[^\]]*\]/g, "").replace(/\*/g, "");
  t = t.replace(/1\.6M/g, "1.6 million");
  FIX.forEach(([a, b]) => {
    t = t.replace(a, b);
  });
  return t;
}
const ABBR = /(?:^|\s)(Mt|Dr|Mr|Ms|Mrs|St|vs|etc)\.$/;
function splitSentences(t) {
  const out = [];
  let start = 0;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch !== "." && ch !== "!" && ch !== "?") continue;
    let j = i + 1;
    while (j < t.length && /[.!?"”'’)\]]/.test(t[j])) j++;
    if (j >= t.length) break;
    if (!/\s/.test(t[j])) continue;
    let k = j;
    while (k < t.length && /\s/.test(t[k])) k++;
    if (k >= t.length) break;
    if (!/["“'‘(\[A-Z0-9‖*]/.test(t[k])) continue;
    if (ch === "." && ABBR.test(t.slice(start, i + 1))) continue;
    out.push(t.slice(start, j).trim());
    start = k;
    i = k - 1;
  }
  const rest = t.slice(start).trim();
  if (rest) out.push(rest);
  return out.length ? out : [t];
}
function buildSegs() {
  const list = [];
  if (mode === "cue") {
    document.querySelectorAll("#view li.cue").forEach((li) => {
      const c = curCues[+li.dataset.i];
      const t = c && c.target;
      if (!t || t.t === "note" || t.t === "story") return;
      const txt = t.text.map((x) => (t.t === "ask" ? x.replace(/\s*\([^)]*\)/g, "") : x)).join(" ");
      (bySentence ? splitSentences(txt) : [txt]).forEach((x) =>
        list.push({ el: li, box: li, text: fixSpeech(x) })
      );
    });
    return list;
  }
  document
    .getElementById("view")
    .querySelectorAll(".seg")
    .forEach((el) => {
      if (el.closest("details.deep:not([open])")) return;
      if (!bySentence) {
        list.push({ el: el, box: el, text: fixSpeech(rawText(el)) });
        return;
      }
      const sents = splitSentences(rawText(el));
      if (
        sents.length > 1 &&
        !el.dataset.say &&
        !el.dataset.sayLabel &&
        (el.dataset.src || el.children.length === 0)
      ) {
        el.innerHTML = sents
          .map((x) => `<span class="sent">${el.dataset.src ? fmtP(x) : esc(x)}</span>`)
          .join(" ");
        [...el.querySelectorAll(".sent")].forEach((sp, i) =>
          list.push({ el: sp, box: el, text: fixSpeech(sents[i]) })
        );
      } else {
        sents.forEach((x) => list.push({ el: el, box: el, text: fixSpeech(x) }));
      }
    });
  return list;
}
const BADV = /(en[-_]IN|en[-_]NG|Nigeria|India|Rishi|Veena|Lekha|Isha|Sangeeta|Neel|Kajal|Aditi|Raveena)/i;
function okVoice(v) {
  return v && /^en/i.test(v.lang) && !BADV.test(v.lang + " " + v.name);
}
function enVoices() {
  if (!synth) return [];
  const seen = new Set();
  return synth.getVoices().filter((v) => {
    if (!okVoice(v) || seen.has(v.name)) return false;
    seen.add(v.name);
    return true;
  });
}
function setV(u) {
  u.lang = "en-US";
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  }
}
function pickVoice() {
  if (!synth) return;
  const vs = enVoices();
  if (!vs.length) return;
  const chosen = store("kt_voice");
  if (chosen) {
    const v = vs.find((v) => v.name === chosen);
    if (v) {
      voice = v;
      return;
    }
    store("kt_voice", "");
  }
  const pref = ["Samantha", "Google US English", "Microsoft Aria", "Microsoft Jenny", "Alex"];
  voice =
    pref.map((n) => vs.find((v) => v.name.includes(n))).find(Boolean) ||
    vs.find((v) => /en[-_]US/i.test(v.lang)) ||
    vs[0] ||
    null;
}
if (synth) {
  pickVoice();
  try {
    synth.addEventListener("voiceschanged", pickVoice);
  } catch (e) {
    synth.onvoiceschanged = pickVoice;
  }
}
let speakTok = 0;
const PAUSE_MS = 750;
function stopSpeech() {
  speakTok++;
  try {
    synth && synth.cancel();
  } catch (e) {}
}
// speak text in parts split at ‖, with a short silence between them
function speakParts(text, onDone) {
  const parts = text
      .split("‖")
      .map((x) => x.trim())
      .filter(Boolean),
    tok = speakTok;
  const sayI = (i) => {
    if (tok !== speakTok) return;
    const u = new SpeechSynthesisUtterance(parts[i]);
    setV(u);
    u.rate = rate;
    u.onend = () => {
      if (tok !== speakTok) return;
      if (i + 1 < parts.length) setTimeout(() => sayI(i + 1), PAUSE_MS);
      else if (onDone) onDone();
    };
    try {
      synth.speak(u);
    } catch (e) {}
  };
  if (parts.length) setTimeout(() => sayI(0), 60);
}
function updateSeg() {
  document.querySelectorAll(".speaking").forEach((e) => e.classList.remove("speaking"));
  const st = document.getElementById("segstat"),
    lbl = document.getElementById("ttsNextLbl");
  if (!synth) {
    st.textContent = "Read aloud isn't supported on this browser";
    ["ttsBack", "ttsRepeat", "ttsNext"].forEach((i) => (document.getElementById(i).disabled = true));
    return;
  }
  const unit = bySentence ? "Sentence" : "Part";
  if (seg < 0) {
    st.textContent = `${segs.length} ${bySentence ? "sentences" : "parts"} · tap Play`;
    lbl.textContent = "Play";
  } else {
    st.textContent = `${unit} ${seg + 1} of ${segs.length}`;
    lbl.textContent = seg >= segs.length - 1 && idx < STOPS.length - 1 ? "Next stop" : "Next";
  }
  document.getElementById("ttsBack").disabled = seg <= 0 && idx === 0;
  document.getElementById("ttsNext").disabled = seg >= segs.length - 1 && idx === STOPS.length - 1;
}
function speakCurrent() {
  if (!synth || seg < 0 || !segs[seg]) return;
  stopSpeech();
  const el = segs[seg].el;
  const d = el.closest("details");
  if (d) d.open = true;
  updateSeg();
  el.classList.add("speaking");
  const r = el.getBoundingClientRect(),
    barTop = document.querySelector("nav.bottom").getBoundingClientRect().top,
    headBot = document.querySelector("header").getBoundingClientRect().bottom;
  if (r.top < headBot + 8 || r.bottom > barTop - 8)
    el.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  speakParts(segs[seg].text, () => el.classList.remove("speaking"));
}
document.getElementById("ttsNext").onclick = () => {
  if (seg < segs.length - 1) {
    seg++;
    speakCurrent();
  } else if (idx < STOPS.length - 1) {
    go(1);
    seg = 0;
    speakCurrent();
  }
};
document.getElementById("ttsBack").onclick = () => {
  if (seg > 0) {
    seg--;
    speakCurrent();
  } else if (idx > 0) {
    go(-1);
    seg = segs.length - 1;
    speakCurrent();
  }
};
document.getElementById("ttsRepeat").onclick = () => {
  if (seg < 0) seg = 0;
  speakCurrent();
};

// ---- Bluetooth earphone / lock-screen controls (Media Session) ----
// A silent looping track makes the page the active media player, so headset buttons reach it.
const ms = "mediaSession" in navigator ? navigator.mediaSession : null;
let silent = null;
function keepPlayer() {
  if (!ms) return;
  try {
    if (!silent) {
      silent = new Audio("silence.wav?v=2");
      silent.loop = true;
      silent.volume = 1;
      // Fallback for frames that don't receive headset actions: a headset tap pauses this track,
      // so treat any pause we didn't cause as "next sentence" and resume.
      let lastTap = 0;
      silent.addEventListener("pause", () => {
        const now = Date.now();
        if (now - lastTap < 500) {
          silent.play().catch(() => {});
          return;
        }
        lastTap = now;
        document.getElementById("ttsNext").click();
        setTimeout(() => {
          silent.play().catch(() => {});
        }, 120);
      });
    }
    const pr = silent.play();
    if (pr && pr.then)
      pr.then(
        () => earStatus("Earphone controls: on"),
        (err) => earStatus("Earphone controls: blocked here (" + ((err && err.name) || "error") + ")")
      );
    ms.playbackState = "playing";
  } catch (e) {}
}
function earStatus(t) {
  const el = document.getElementById("earStat");
  if (el) el.textContent = t;
}
function updateMeta() {
  if (!ms || typeof MediaMetadata === "undefined") return;
  try {
    const st = STOPS[idx];
    ms.metadata = new MediaMetadata({
      title: seg >= 0 && segs[seg] ? segs[seg].text.slice(0, 80) : st.title,
      artist: st.eyebrow + " · " + st.title,
      album: "Kinosaki Tour Practice",
    });
  } catch (e) {}
}
const tapNext = () => {
  document.getElementById("ttsNext").click();
};
const tapBack = () => {
  document.getElementById("ttsBack").click();
};
const tapRepeat = () => {
  document.getElementById("ttsRepeat").click();
};
if (!ms) {
  setTimeout(() => earStatus("Earphone controls: not supported here"), 0);
}
if (ms) {
  const set = (a, f) => {
    try {
      ms.setActionHandler(a, f);
    } catch (e) {}
  };
  set("play", tapNext); // single tap: next sentence
  set("pause", tapNext); // single tap while "playing": next sentence
  set("nexttrack", tapNext); // double tap: next sentence
  set("previoustrack", tapBack); // triple tap: back one sentence
  set("seekbackward", tapRepeat); // rewind: repeat this sentence
  set("seekforward", tapNext);
  ["ttsNext", "ttsBack", "ttsRepeat"].forEach((id) =>
    document.getElementById(id).addEventListener("click", () => {
      keepPlayer();
      setTimeout(updateMeta, 80);
    })
  );
}
const RATES = [0.8, 0.9, 1, 1.2];
function showRate() {
  document.getElementById("rateBtn").textContent = `Speed ${rate}x`;
}
document.getElementById("rateBtn").onclick = () => {
  rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length] || 0.9;
  store("kt_rate", String(rate));
  showRate();
  if (seg >= 0) speakCurrent();
};
if (!RATES.includes(rate)) rate = 0.9;
showRate();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") stopSpeech();
});

function showSent() {
  const b = document.getElementById("sentBtn");
  b.setAttribute("aria-pressed", bySentence);
}
document.getElementById("sentBtn").onclick = () => {
  stopSpeech();
  bySentence = !bySentence;
  store("kt_sent", bySentence ? "1" : "0");
  showSent();
  render();
};
showSent();
document.getElementById("view").addEventListener(
  "toggle",
  (e) => {
    if (e.target.matches && e.target.matches("details.deep") && mode !== "cue") {
      const cur = segs[seg] && segs[seg].el;
      segs = buildSegs();
      seg = cur ? segs.findIndex((x) => x.el === cur) : -1;
      updateSeg();
    }
  },
  true
);
// live status links: add a fresh timestamp on every tap so the phone never shows an old cached copy
document.addEventListener(
  "click",
  (e) => {
    const a = e.target.closest("a.livelink");
    if (!a) return;
    a.href = a.dataset.base + "?t=" + Date.now() + (a.dataset.hash || "");
  },
  true
);

// photo lightbox: tap a thumbnail to enlarge, tap again to close
const lb = document.getElementById("lightbox");
let lbReturn = null;
document.addEventListener("click", (e) => {
  if (e.target.closest(".mapzoom")) {
    mapWhole = !mapWhole;
    render();
    return;
  }
  const t = e.target.closest(".thumb");
  if (!t) return;
  e.preventDefault();
  lbReturn = t;
  document.getElementById("lbImg").src = `img/${t.dataset.img}.jpg`;
  document.getElementById("lbImg").alt = t.dataset.cap;
  document.getElementById("lbCap").textContent = t.dataset.cap;
  lb.hidden = false;
  lb.tabIndex = -1;
  lb.focus();
});
function closeLb() {
  if (lb.hidden) return;
  lb.hidden = true;
  if (lbReturn) lbReturn.focus();
}
lb.addEventListener("click", closeLb);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLb();
});
