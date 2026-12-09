/*
 * 12. App mode and the self-guided tour
 *
 * What it does
 *   - The start screen that asks Guide training or Self-guided tour (saved as "kt_app"), and setApp() to switch.
 *   - VL(): the visitor screen's own English and Japanese labels.
 *   - vRender(): draws a visitor stop from data/visitor-tour.js, with today's bath status and the map.
 *   - vPlay(): reads the stop aloud one paragraph at a time, highlighting each paragraph.
 *   - Follow my location: distance and direction to the stop, and moving to the next stop on arrival
 *     (within about 35 m). "Read aloud when I arrive" starts the narration by itself.
 *   - Opens the 3D view and the AR camera.
 *
 * How to change it by hand
 *   - Narration text is in data/visitor-tour.js. Button labels are in VL().
 *   - The arrival distance is the 35 in vOnPos(); "You're here" uses 40 in vGpsLine().
 */

Object.assign(JA, {
  "Day and night mode": "昼・夜モード",
  Day: "昼",
  Night: "夜",
  "Match my phone": "スマホの設定に合わせる",
  "Night mode uses dark colors that are easier on the eyes in the evening.":
    "夜モードは暗い配色で、夜でも目が疲れにくくなります。",
  "App mode": "アプリのモード",
  "Guide training": "ガイド研修",
  "Self-guided tour": "セルフガイドツアー",
});
const VL = (k) =>
  ({
    en: {
      start: "Start the tour",
      guide: "Guide training",
      guideD:
        "For new guides: the full tour script, cues, timing, practice with read-aloud, and the 3D route.",
      visit: "Self-guided tour",
      visitD:
        "For visitors: an audio guide that tells the story at each stop, follows your location, and shows the route in 2D and 3D.",
      choose: "How will you use this app?",
      later: "You can switch anytime in Settings.",
      stop: "Stop",
      of: "of",
      play: "Play",
      pause: "Pause",
      prev: "Back",
      next: "Next",
      follow: "Follow my location",
      auto: "Read aloud when I arrive",
      arrive: "Arriving at a stop",
      autoD:
        "With Follow my location on, the guide moves to the next stop when you get there. Turn this on to have it start reading right away.",
      gpsOff: "Location is off. Tap Follow my location to have the guide move with you.",
      gpsWait: "Finding your location…",
      gpsDeny: "Location isn't available. You can still tap Next at each stop.",
      here: "You're here.",
      toward: (m, dir, n) => `${m} to ${n}, head ${dir}.`,
      map3d: "3D view",
      ar: "AR camera",
      stops: "Stops",
      mode: "App mode",
      openNow: (c) => `Open now, until ${c}:00`,
      opensAt: (o) => `Opens at ${o}:00 today`,
      closed: "Closed today (weekly day off)",
      reno: "Closed for renovation",
      done: "Last entry has passed for today",
      baths: (open, shut) =>
        `Bath houses open today: ${open || "none"}.${shut ? ` Closed today: ${shut}.` : ""} Most stay open until 11 pm, with last entry at 10:30.`,
      crabIn: "And it's crab season right now, so this whole street is full of fresh crab.",
      crabOut: "",
      lang: "日本語",
      finish: "Finish",
    },
    ja: {
      start: "ツアーを始める",
      guide: "ガイド研修",
      guideD: "新人ガイド向け：ツアー台本、キュー、時間配分、読み上げ練習、3Dルート。",
      visit: "セルフガイドツアー",
      visitD:
        "観光客向け：各スポットで解説を読み上げ、現在地に合わせて進み、2Dと3Dでルートを表示する音声ガイド。",
      choose: "このアプリの使い方を選んでください",
      later: "設定からいつでも切り替えられます。",
      stop: "スポット",
      of: "/",
      play: "再生",
      pause: "一時停止",
      prev: "戻る",
      next: "次へ",
      follow: "現在地に合わせて進む",
      auto: "到着したら自動で読み上げ",
      arrive: "スポット到着時",
      autoD:
        "「現在地に合わせて進む」がオンのとき、スポットに着くとガイドが次へ進みます。これをオンにすると、すぐに読み上げを始めます。",
      gpsOff: "位置情報はオフです。「現在地に合わせて進む」を押すと、歩く場所に合わせてガイドが進みます。",
      gpsWait: "現在地を確認しています…",
      gpsDeny: "位置情報が使えません。各スポットで「次へ」を押して進んでください。",
      here: "現在地はこのスポットです。",
      toward: (m, dir, n) => `${n}まで${m}、${dir}へ進んでください。`,
      map3d: "3D表示",
      ar: "ARカメラ",
      stops: "スポット一覧",
      mode: "アプリのモード",
      openNow: (c) => `営業中（${c}:00まで）`,
      opensAt: (o) => `本日は${o}:00から営業`,
      closed: "本日定休日",
      reno: "改装のため休館中",
      done: "本日の受付は終了しました",
      baths: (open, shut) =>
        `今日営業している外湯：${open || "なし"}。${shut ? `本日お休み：${shut}。` : ""}多くの外湯は夜11時まで（最終受付10時半）です。`,
      crabIn: "今はちょうどカニの季節なので、通りには新鮮なカニがたくさん並んでいます。",
      crabOut: "",
      lang: "English",
      finish: "終了",
    },
  })[LANG === "ja" ? "ja" : "en"][k];
let APP = store("kt_app"),
  vIdx = Math.min(VTOUR.length - 1, Math.max(0, parseInt(store("kt_vidx") || "0", 10) || 0));
let vPlaying = false,
  vPara = -1,
  gpsId = null,
  vAuto = store("kt_vauto") !== "0",
  vPos = null;
function vNow() {
  return new Date();
}
function vResolve(s) {
  const d = vNow(),
    ja = LANG === "ja";
  if (s.includes("{crab}"))
    s = ja
      ? s.replace("{crab}", inCrab(d) ? VL("crabIn") : "")
      : s.replace("{crab}", inCrab(d) ? " " + VL("crabIn") + " " : " ").replace(/\s+/g, " ");
  if (s.includes("{baths}")) {
    const open = [],
      shut = [];
    BATH_ORDER.forEach((k) => {
      const st = bathState(k, d).st,
        n = ja ? VBATHJ[k] : BATHS[k].n;
      (st === "off" || st === "reno" ? shut : open).push(n);
    });
    s = VL("baths")(ja ? open.join("、") : listJoin(open), ja ? shut.join("、") : listJoin(shut));
  }
  return s;
}
function vStatus(k) {
  if (!k) return "";
  const s = bathState(k, vNow()),
    b = BATHS[k];
  const txt =
    s.st === "open"
      ? VL("openNow")(b.c)
      : s.st === "later"
        ? VL("opensAt")(b.o)
        : s.st === "off"
          ? VL("closed")
          : s.st === "reno"
            ? VL("reno")
            : VL("done");
  const cls = s.st === "open" ? "ok" : s.st === "later" ? "soon" : "no";
  return `<span class="vchip ${cls}">${esc((LANG === "ja" ? VBATHJ[k] : b.n) + " · " + txt)}</span>`;
}
function vText() {
  return VTOUR[vIdx][LANG === "ja" ? "ja" : "en"];
}
function vRender() {
  const v = VTOUR[vIdx],
    t = vText(),
    el = document.getElementById("vis");
  el.querySelector("#vCount").textContent = `${VL("stop")} ${vIdx + 1} ${VL("of")} ${VTOUR.length}`;
  el.querySelector("#vTitle").textContent = t.t;
  el.querySelector("#vSub").textContent = t.sub;
  el.querySelector("#vStat").innerHTML = vStatus(v.bath);
  el.querySelector("#vSay").innerHTML = t.say
    .map((p, i) => `<p data-i="${i}"${i === vPara ? ' class="on"' : ""}>${esc(vResolve(p))}</p>`)
    .join("");
  el.querySelector("#vMap").innerHTML = mapHTML(v.sid) || "";
  el.querySelector("#vPrev").disabled = vIdx === 0;
  el.querySelector("#vNext").textContent = vIdx === VTOUR.length - 1 ? VL("finish") : VL("next");
  el.querySelector("#vPlay").innerHTML =
    (vPlaying ? ICON.pause : ICON.play) + `<span>${vPlaying ? VL("pause") : VL("play")}</span>`;
  el.querySelector("#vDots").innerHTML = VTOUR.map(
    (_, i) =>
      `<button class="vdot${i === vIdx ? " on" : i < vIdx ? " past" : ""}" data-v="${i}" aria-label="${VL("stop")} ${i + 1}"></button>`
  ).join("");
  vGpsLine();
  store("kt_vidx", String(vIdx));
}
// narration: one paragraph at a time, highlighted as it plays, in the chosen language
function vVoice() {
  if (!synth) return null;
  const vs = synth.getVoices();
  if (LANG === "ja")
    return (
      vs.find((v) => /^ja/i.test(v.lang) && /Kyoko|O-ren|Google|Nanami|Haruka/i.test(v.name)) ||
      vs.find((v) => /^ja/i.test(v.lang)) ||
      null
    );
  return voice;
}
function vStop() {
  vPlaying = false;
  vPara = -1;
  stopSpeech();
  document.querySelectorAll("#vSay p.on").forEach((p) => p.classList.remove("on"));
  const b = document.getElementById("vPlay");
  if (b) b.innerHTML = ICON.play + `<span>${VL("play")}</span>`;
}
function vPlay(from = 0) {
  if (!synth) {
    return;
  }
  stopSpeech();
  vPlaying = true;
  const tok = speakTok,
    paras = vText().say.map(vResolve),
    vv = vVoice();
  const sayP = (i) => {
    if (tok !== speakTok) return;
    if (i >= paras.length) {
      vStop();
      return;
    }
    vPara = i;
    document.querySelectorAll("#vSay p").forEach((p) => p.classList.toggle("on", +p.dataset.i === i));
    const cur = document.querySelector(`#vSay p[data-i="${i}"]`);
    if (cur) cur.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const u = new SpeechSynthesisUtterance(
      paras[i].replace(/°C/g, LANG === "ja" ? "度" : " degrees Celsius")
    );
    u.lang = LANG === "ja" ? "ja-JP" : "en-US";
    if (vv) {
      u.voice = vv;
      u.lang = vv.lang;
    }
    u.rate = rate * (LANG === "ja" ? 1.05 : 1);
    u.onend = () => {
      if (tok !== speakTok) return;
      setTimeout(() => sayP(i + 1), 550);
    };
    u.onerror = () => {
      if (tok === speakTok) vStop();
    };
    try {
      synth.speak(u);
    } catch (e) {
      vStop();
    }
  };
  document.getElementById("vPlay").innerHTML = ICON.pause + `<span>${VL("pause")}</span>`;
  setTimeout(() => sayP(from), 60);
}
function vGo(i, play) {
  if (i < 0 || i >= VTOUR.length) return;
  vStop();
  vIdx = i;
  vRender();
  document.getElementById("vis").scrollTo({ top: 0 });
  if (play) vPlay(0);
}
// location: distance and direction to the next stop, and auto-advance when you arrive
function vDist(a, b) {
  const R = 6371000,
    r = (x) => (x * Math.PI) / 180,
    dLa = r(b.lat - a.lat),
    dLo = r(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function vBear(a, b) {
  const r = (x) => (x * Math.PI) / 180,
    y = Math.sin(r(b.lng - a.lng)) * Math.cos(r(b.lat)),
    x =
      Math.cos(r(a.lat)) * Math.sin(r(b.lat)) -
      Math.sin(r(a.lat)) * Math.cos(r(b.lat)) * Math.cos(r(b.lng - a.lng));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
const VDIR = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
function vTargetIdx() {
  return vIdx;
}
function vGpsLine() {
  const el = document.getElementById("vGps");
  if (!el) return;
  if (gpsId === null) {
    el.textContent = VL("gpsOff");
    return;
  }
  if (!vPos) {
    el.textContent = vPos === false ? VL("gpsDeny") : VL("gpsWait");
    return;
  }
  const v = VTOUR[vIdx],
    p = pin(v.pins[0]);
  const d = vDist(vPos, p);
  if (d < 40) {
    el.textContent = VL("here");
    return;
  }
  const dirW = VDIR[Math.round(vBear(vPos, p) / 45) % 8],
    dir = LANG === "ja" ? DIRJ[dirW] : dirW,
    m = d > 950 ? (d / 1000).toFixed(1) + " km" : Math.round(d / 10) * 10 + " m";
  el.textContent = VL("toward")(m, dir, vText().t);
}
function vOnPos(pos) {
  vPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
  // arriving at the next stop moves the guide forward (and reads it aloud if that's on)
  for (let j = vIdx + 1; j < Math.min(VTOUR.length, vIdx + 3); j++) {
    const p = pin(VTOUR[j].pins[0]);
    if (vDist(vPos, p) < 35) {
      vGo(j, vAuto);
      if (navigator.vibrate) navigator.vibrate(120);
      return;
    }
  }
  vGpsLine();
}
function vFollow(on) {
  const b = document.getElementById("vFollow");
  if (on && navigator.geolocation) {
    vPos = null;
    gpsId = navigator.geolocation.watchPosition(
      vOnPos,
      () => {
        vPos = false;
        vGpsLine();
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    );
  } else {
    if (gpsId !== null && navigator.geolocation) navigator.geolocation.clearWatch(gpsId);
    gpsId = null;
    vPos = null;
  }
  b.setAttribute("aria-pressed", gpsId !== null);
  vGpsLine();
}
function vOpen3d() {
  vStop();
  const m = (VTOUR[vIdx].sid || "").match(/^s(\d+)$/),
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
function vOpenAR() {
  vStop();
  openAR(VTOUR[vIdx].pins[0]);
}
addEventListener("message", (e) => {
  const d = e.data;
  if (!d || !d.ktar) return;
  if (d.ktar === "close") document.getElementById("var").hidden = true;
  if (d.ktar === "stop") {
    const i = VTOUR.findIndex((v) => v.pins.includes(d.k));
    document.getElementById("var").hidden = true;
    if (i < 0) return;
    if (APP === "visit") vGo(i, false);
    else {
      // guide training: jump to the matching guide stop
      const g = STOPS.findIndex((s) => s.id === VTOUR[i].sid);
      if (g >= 0) {
        stopSpeech();
        idx = g;
        render();
      }
    }
  }
});
function setApp(m) {
  APP = m;
  store("kt_app", m);
  document.documentElement.classList.toggle("visitor", m === "visit");
  document.getElementById("pick").hidden = true;
  document.getElementById("vis").hidden = m !== "visit";
  document
    .querySelectorAll("#setApp .chipbtn")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.app === m));
  if (m === "visit") {
    stopSpeech();
    vRender();
  } else {
    vStop();
    vFollow(false);
  }
}
(function initApp() {
  const pk = document.getElementById("pick"),
    vi = document.getElementById("vis");
  pk.querySelector("#pkQ").textContent = VL("choose");
  pk.querySelector("#pkLater").textContent = VL("later");
  pk.querySelector("#pkGuide b").textContent = VL("guide");
  pk.querySelector("#pkGuide span").textContent = VL("guideD");
  pk.querySelector("#pkVisit b").textContent = VL("visit");
  pk.querySelector("#pkVisit span").textContent = VL("visitD");
  pk.querySelector("#pkLang").textContent = VL("lang");
  vi.querySelector("#vLang").textContent = VL("lang");
  vi.querySelector("#vFollow span").textContent = VL("follow");
  document.getElementById("setAutoL").textContent = VL("arrive");
  document.querySelector("#setAuto span").textContent = VL("auto");
  document.getElementById("setAutoD").textContent = VL("autoD");
  if (typeof bgRender === "function") bgRender();
  vi.querySelector("#v3dBtn span").textContent = VL("map3d");
  vi.querySelector("#vArBtn span").textContent = VL("ar");
  vi.querySelector("#vArBtn").onclick = vOpenAR;
  vi.querySelector("#vPrev").textContent = VL("prev");
  document.getElementById("setAuto").setAttribute("aria-pressed", vAuto);
  const flip = () => {
    store("kt_lang", LANG === "ja" ? "en" : "ja");
    location.reload();
  };
  pk.querySelector("#pkLang").onclick = flip;
  vi.querySelector("#vLang").onclick = flip;
  pk.querySelector("#pkGuide").onclick = () => setApp("guide");
  pk.querySelector("#pkVisit").onclick = () => setApp("visit");
  vi.querySelector("#vPlay").onclick = () => (vPlaying ? vStop() : vPlay(Math.max(0, vPara)));
  vi.querySelector("#vPrev").onclick = () => vGo(vIdx - 1, false);
  vi.querySelector("#vNext").onclick = () => {
    if (vIdx === VTOUR.length - 1) {
      vStop();
      vFollow(false);
      vGo(0, false);
    } else vGo(vIdx + 1, vPlaying);
  };
  vi.querySelector("#vDots").onclick = (e) => {
    const b = e.target.closest(".vdot");
    if (b) vGo(+b.dataset.v, false);
  };
  vi.querySelector("#vSay").onclick = (e) => {
    const p = e.target.closest("p");
    if (p) vPlay(+p.dataset.i);
  };
  vi.querySelector("#vFollow").onclick = () => vFollow(gpsId === null);
  document.getElementById("setAuto").onclick = (e) => {
    vAuto = !vAuto;
    store("kt_vauto", vAuto ? "1" : "0");
    e.currentTarget.setAttribute("aria-pressed", vAuto);
  };
  vi.querySelector("#v3dBtn").onclick = vOpen3d;
  vi.querySelector("#vSet").onclick = () => document.getElementById("openSet").click();
  vi.querySelector("#vMap").addEventListener(
    "click",
    (e) => {
      if (e.target.closest(".map3d")) {
        e.stopPropagation();
        vOpen3d();
      }
    },
    true
  );
  document.querySelectorAll("#setApp .chipbtn").forEach(
    (b) =>
      (b.onclick = () => {
        setApp(b.dataset.app);
        document.getElementById("closeSet").click();
      })
  );
  if (APP === "guide" || APP === "visit") setApp(APP);
  else pk.hidden = false;
})();
