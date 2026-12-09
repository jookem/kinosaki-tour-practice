/*
 * 10. Settings
 *
 * What it does
 *   - Language, script view, practice tools, reading speed, voice, text size, day and night mode,
 *     keep screen on, name and introduction, and backup / restore / reset.
 *   - applyLook(): applies text size and day / night mode. The colors for each mode are in css/app.css.
 *   - Backup saves every "kt_" setting to a file; restore loads one back.
 *
 * How to change it by hand
 *   - The settings buttons themselves are in index.html (inside <div id="settings">).
 */

const setBox = document.getElementById("settings");
document.getElementById("openSet").onclick = () => {
  stopSpeech();
  fillVoices();
  syncSet();
  setBox.hidden = false;
};
document.getElementById("closeSet").onclick = () => {
  setBox.hidden = true;
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !setBox.hidden) setBox.hidden = true;
});
function applyLook() {
  const z = parseFloat(store("kt_zoom") || "1") || 1;
  document.documentElement.style.setProperty("--zoom", z);
  const th = store("kt_theme") || "";
  if (th) document.documentElement.setAttribute("data-theme", th);
  else document.documentElement.removeAttribute("data-theme");
}
applyLook();
function syncSet() {
  document
    .querySelectorAll("#setLang .chipbtn")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === LANG));
  document
    .querySelectorAll("#setZoom .chipbtn")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.z === (store("kt_zoom") || "1")));
  document
    .querySelectorAll("#setTheme .chipbtn")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === (store("kt_theme") || "")));
  document.getElementById("setRate").innerHTML = RATES.map(
    (r) => `<button class="chipbtn" data-r="${r}" aria-pressed="${r === rate}">${r}x</button>`
  ).join("");
  document.getElementById("wakeBtn").setAttribute("aria-pressed", store("kt_wake") === "1");
}
document.getElementById("setLang").onclick = (e) => {
  const b = e.target.closest("[data-lang]");
  if (!b || b.dataset.lang === LANG) return;
  store("kt_lang", b.dataset.lang);
  location.reload();
};
document.getElementById("setZoom").onclick = (e) => {
  const b = e.target.closest("[data-z]");
  if (!b) return;
  store("kt_zoom", b.dataset.z);
  applyLook();
  syncSet();
};
document.getElementById("setTheme").onclick = (e) => {
  const b = e.target.closest("[data-t]");
  if (!b) return;
  store("kt_theme", b.dataset.t);
  applyLook();
  syncSet();
};
document.getElementById("setRate").onclick = (e) => {
  const b = e.target.closest("[data-r]");
  if (!b) return;
  rate = parseFloat(b.dataset.r);
  store("kt_rate", String(rate));
  showRate();
  syncSet();
};
// voice
function fillVoices() {
  const sel = document.getElementById("voiceSel");
  if (!synth) {
    sel.disabled = true;
    return;
  }
  const vs = enVoices();
  const cur = store("kt_voice") || "";
  sel.innerHTML =
    `<option value="">${T("Default voice")}</option>` +
    vs
      .map(
        (v) =>
          `<option value="${esc(v.name)}"${v.name === cur ? " selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`
      )
      .join("");
}
document.getElementById("voiceSel").onchange = (e) => {
  store("kt_voice", e.target.value);
  voice = null;
  pickVoice();
  document.getElementById("voiceTest").click();
};
document.getElementById("voiceTest").onclick = () => {
  if (!synth) return;
  stopSpeech();
  const u = new SpeechSynthesisUtterance(
    "Welcome to Kinosaki Onsen. Let's walk along the willow-lined canal."
  );
  setV(u);
  u.rate = rate;
  setTimeout(() => {
    try {
      synth.speak(u);
    } catch (err) {}
  }, 60);
};
// keep screen on
let wakeLock = null;
async function wakeOn() {
  try {
    if (!("wakeLock" in navigator)) throw 0;
    wakeLock = await navigator.wakeLock.request("screen");
  } catch (e) {
    wakeLock = null;
    const n = document.getElementById("wakeNote");
    if (n && store("kt_wake") === "1" && !("wakeLock" in navigator))
      n.textContent = T("This browser can't keep the screen on.");
  }
}
function wakeOff() {
  try {
    wakeLock && wakeLock.release();
  } catch (e) {}
  wakeLock = null;
}
document.getElementById("wakeBtn").onclick = () => {
  const on = store("kt_wake") !== "1";
  store("kt_wake", on ? "1" : "0");
  on ? wakeOn() : wakeOff();
  syncSet();
};
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && store("kt_wake") === "1") wakeOn();
});
if (store("kt_wake") === "1") wakeOn();
// details, backup, restore, reset
document.getElementById("setMine").onclick = () => {
  setBox.hidden = true;
  openMine();
  setTimeout(() => {
    const f = document.getElementById("meName");
    f && f.focus();
  }, 50);
};
function ktKeys() {
  const ks = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (/^kt_/.test(k)) ks.push(k);
    }
  } catch (e) {}
  return ks;
}
document.getElementById("bkSave").onclick = () => {
  const data = {};
  ktKeys().forEach((k) => (data[k] = store(k)));
  const blob = new Blob(
    [JSON.stringify({ app: "kinosaki-tour-practice", v: 1, saved: new Date().toISOString(), data }, null, 1)],
    { type: "application/json" }
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `kinosaki-tour-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
};
document.getElementById("bkLoad").onclick = () => document.getElementById("bkFile").click();
document.getElementById("bkFile").onchange = (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const n = document.getElementById("bkNote");
    try {
      const j = JSON.parse(r.result);
      if (j.app !== "kinosaki-tour-practice" || !j.data) throw 0;
      Object.keys(j.data)
        .filter((k) => /^kt_/.test(k))
        .forEach((k) => store(k, j.data[k]));
      n.textContent = T("Restored. Reloading…");
      setTimeout(() => location.reload(), 600);
    } catch (err) {
      n.textContent = T("That file isn't a backup from this app.");
    }
  };
  r.readAsText(f);
  e.target.value = "";
};
let resetArm = false;
document.getElementById("bkReset").onclick = (e) => {
  const b = e.currentTarget;
  if (!resetArm) {
    resetArm = true;
    b.textContent = T("Tap again to erase everything");
    setTimeout(() => {
      resetArm = false;
      b.textContent = T("Reset everything");
    }, 4000);
    return;
  }
  ktKeys().forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch (err) {}
  });
  location.reload();
};
