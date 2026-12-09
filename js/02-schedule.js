/*
 * 2. Live schedule: works out what's open today from the tour date and start time
 *
 * What it does
 *   - BATHS: each bath house's hours and weekly day off. Used for the status badges, the Tour day page,
 *     the script's {bath:...} lines and the self-guided tour.
 *   - SHOPS: hours for shops the script mentions by name.
 *   - TOUR: the tour date and start time, set on the Before the tour page.
 *   - Functions that turn those into words: bathLine(), crabLine(), ropeLine() and so on.
 *
 * How to change it by hand
 *   - Bath house hours: o = opening hour, c = closing hour (24-hour clock), off = weekly day off
 *     (0 Sunday, 1 Monday ... 6 Saturday). reno: true marks a bath closed for renovation.
 *   - Shop hours: h is a list of [open, close] hours (12.5 = 12:30), off is the weekly day off.
 *   - Crab season dates are in inCrab(). Ropeway closures (2nd and 4th Thursday) are in ropewayClosed().
 */

const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MON = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
// Bath houses (Kinosaki Onsen Tourism Association). Last entry is 30 min before closing.
const BATHS = {
  sato: { n: "Satono-yu", reno: true },
  jizo: { n: "Jizo-yu", o: 7, c: 23, off: 1 },
  yana: { n: "Yanagi-yu", o: 15, c: 23, off: 4 },
  ichi: { n: "Ichino-yu", o: 7, c: 23, off: 3 },
  gosho: { n: "Goshono-yu", o: 7, c: 23, off: 4 },
  manda: { n: "Mandara-yu", o: 15, c: 23, off: 3 },
  kono: { n: "Kono-yu", o: 7, c: 23, off: 2 },
};
const BATH_ORDER = ["sato", "jizo", "yana", "ichi", "gosho", "manda", "kono"];
const BATH_STOP = { sato: "s1", jizo: "s3", yana: "s4", ichi: "s5", gosho: "s7", manda: "s9", kono: "s10" };
// Shops (Google Maps hours). h = open intervals in hours, off = weekly closed day.
const SHOPS = {
  oke: { n: "Okesho", h: [[11, 19]] },
  mik: {
    n: "Mikuni Dining",
    h: [
      [11, 13.5],
      [17.5, 20.5],
    ],
    off: 3,
  },
  ueda: { n: "Gyusho Ueda", h: [[10, 17.5]], off: 3 },
  deli: { n: "the Tajima Beef Delicatessen", h: [[10, 17]], off: 4 },
  cree: { n: "Creezan", h: [[10, 17]], off: 3 },
  mina: {
    n: "Minatoya",
    h: [
      [8.5, 17.5],
      [20, 22],
    ],
  },
  furu: { n: "Furuya", h: [[9.5, 21.5]] },
  iroha: { n: "IROHA", h: [[10.5, 22]], off: 4 },
  kami: { n: "Kamiya", h: [[10, 18]] },
  fbyana: { n: "the Yanagi-yu foot bath", h: [[15, 23]], off: 4 },
  fbichi: { n: "the Ichino-yu foot bath", h: [[7, 23]] },
  fbmoto: { n: "the Motoyu foot bath", h: [[0, 24]] },
  egg: { n: "the Motoyu egg shop", h: [[14, 22]], hSun: [[10, 22]], off: 4 },
};
function pad2(n) {
  return String(n).padStart(2, "0");
}
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
let TOUR = { date: store("kt_date") || todayISO(), start: store("kt_start") || "14:00" };
function tourStart() {
  const [y, m, d] = TOUR.date.split("-").map(Number);
  const [hh, mm] = TOUR.start.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
}
function stopOffset(i) {
  let t = 0;
  for (let j = 0; j < i; j++) t += STOPS[j].min || 0;
  return t;
}
function stopTime(i) {
  return new Date(tourStart().getTime() + stopOffset(i) * 60000);
}
function stopIdx(id) {
  return STOPS.findIndex((s) => s.id === id);
}
function hrs(d) {
  return d.getHours() + d.getMinutes() / 60;
}
function fmtH(h) {
  let H = Math.floor(h),
    M = Math.round((h - H) * 60);
  if (H >= 24) H -= 24;
  const ap = H < 12 ? "am" : "pm";
  let h12 = H % 12;
  if (h12 === 0) h12 = 12;
  return M ? `${h12}:${pad2(M)} ${ap}` : `${h12} ${ap}`;
}
function fmtT(d) {
  return fmtH(hrs(d));
}
function fmtClock(d) {
  const h = d.getHours() % 12 || 12;
  return `${h}:${pad2(d.getMinutes())}`;
}
function atRange(i) {
  const a = stopTime(i),
    b = new Date(a.getTime() + (STOPS[i].min || 0) * 60000);
  return `${fmtClock(a)} to ${fmtT(b)}`;
}
function closeWord(h) {
  return h >= 23 ? "11 tonight" : fmtH(h);
}
function bathState(k, d) {
  const b = BATHS[k];
  if (b.reno) return { st: "reno" };
  if (d.getDay() === b.off) return { st: "off" };
  const h = hrs(d);
  if (h < b.o) return { st: "later", at: b.o, mins: Math.round((b.o - h) * 60) };
  if (h >= b.c - 0.5) return { st: "done" };
  return { st: "open" };
}
function shopState(k, d) {
  const s = SHOPS[k];
  if (s.off !== undefined && d.getDay() === s.off) return { st: "off" };
  const iv = d.getDay() === 0 && s.hSun ? s.hSun : s.h,
    h = hrs(d);
  for (const [a, b] of iv) {
    if (h >= a && h < b) return { st: "open", until: b };
  }
  const nx = iv.find(([a]) => a > h);
  if (nx) return { st: iv[0][0] < h ? "break" : "later", at: nx[0] };
  return { st: "done" };
}
function inCrab(d) {
  const m = d.getMonth(),
    day = d.getDate();
  return (m === 10 && day >= 6) || m === 11 || m <= 2;
}
function daysToCrab(d) {
  let y = d.getFullYear();
  let s = new Date(y, 10, 6);
  if (d > s) s = new Date(y + 1, 10, 6);
  return Math.round(
    (new Date(s.getFullYear(), s.getMonth(), s.getDate()) -
      new Date(d.getFullYear(), d.getMonth(), d.getDate())) /
      86400000
  );
}
function ropewayClosed(d) {
  return d.getDay() === 4 && (Math.ceil(d.getDate() / 7) === 2 || Math.ceil(d.getDate() / 7) === 4);
}
function ropewayDone(d) {
  return hrs(d) >= 17;
}
function ordinal(n) {
  return n + (["th", "st", "nd", "rd"][((n % 100) - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");
}

// spoken lines for each bath, by state
function bathLine(k, d) {
  const b = BATHS[k],
    s = bathState(k, d),
    day = DOW[d.getDay()];
  if (s.st === "reno") return `Right now ${b.n} is closed for renovation.`;
  const L =
    {
      jizo: {
        open: "Jizo-yu is open right now, from 7 in the morning until 11 at night, so you could come back after the tour.",
        off: `Today is ${day}, Jizo-yu's day off, so come back another day if you can.`,
      },
      yana: {
        open: "Yanagi-yu is open now until 11 tonight, so you can try it after the tour.",
        later: `It opens at ${fmtH(b.o)} today, so you can come back after the tour.`,
        off: `Today is ${day}, Yanagi-yu's day off, so we can't go in. But if you're staying more than one night, I really recommend coming back.`,
      },
      ichi: {
        open: "It's open now, until 11 tonight.",
        off: `Today is ${day}, Ichino-yu's day off, so come back tomorrow if you can.`,
      },
      gosho: {
        open: "It's open now until 11 tonight, so don't miss it.",
        off: `Unfortunately, ${day} is Goshono-yu's day off, so today we'll admire it from out here. If you have another night, put this one at the top of your list.`,
      },
      manda: {
        open: "It's open now until 11 tonight, so you can make your wish right after the tour.",
        later:
          s.mins <= 20
            ? "And good timing: Mandara-yu opens at 3 o'clock, so it's opening in just a few minutes. If you want to make your wish today, you can go in after the tour."
            : `Mandara-yu opens at ${fmtH(b.o)} today, so you can come back after the tour to make your wish.`,
        off: `Today is ${day}, Mandara-yu's day off, so save your wish for another day.`,
      },
      kono: {
        open: "It's open now, until 11 tonight.",
        off: `Today is ${day}, Kono-yu's day off, so come back another day if you can.`,
      },
    }[k] || {};
  if (s.st === "open") return L.open || `${b.n} is open now, until 11 tonight.`;
  if (s.st === "later") return L.later || `${b.n} opens at ${fmtH(b.o)} today.`;
  if (s.st === "off") return L.off || `Today is ${day}, ${b.n}'s day off.`;
  return `${b.n} is closed for tonight, but it opens again tomorrow.`;
}
function bathCue(k, d) {
  const b = BATHS[k],
    s = bathState(k, d);
  return s.st === "reno"
    ? "closed (renovation)"
    : s.st === "off"
      ? `CLOSED today (${DOW[d.getDay()]})`
      : s.st === "later"
        ? `opens ${fmtH(b.o)} today`
        : s.st === "open"
          ? `open now until 11 pm`
          : "closed for tonight";
}
function bathChip(k, d) {
  const b = BATHS[k],
    s = bathState(k, d);
  return s.st === "reno"
    ? [`${b.n} closed (renovation)`, "closed"]
    : s.st === "off"
      ? [`${b.n} closed (${DOW[d.getDay()]})`, "closed"]
      : s.st === "later"
        ? [`${b.n} opens ${fmtH(b.o)}`]
        : s.st === "open"
          ? [`${b.n} open now · until 11 pm`]
          : [`${b.n} closed for tonight`, "closed"];
}
function shopLine(k, d) {
  const s = shopState(k, d),
    day = DOW[d.getDay()];
  const L =
    {
      mik: {
        open:
          (s.until || 0) <= 14
            ? `It's open right now for lunch, until 1:30 pm, and again for dinner from 5:30.`
            : `It's open now for dinner, until ${fmtH(s.until)}, so it's a great choice for tonight.`,
        break: `It's on its afternoon break right now, but it opens again for dinner at ${fmtH(s.at || 17.5)}, so it's a great choice for tonight.`,
        later: `It opens at ${fmtH(s.at || 11)} today.`,
        off: `It's closed on ${day}s, so try it another day.`,
        done: "It's closed for today, so try it another day.",
      },
      ueda: {
        open: `It's open now until ${fmtH(17.5)}.`,
        off: `It's closed on ${day}s, though.`,
        later: "It opens at 10 am.",
        done: "It's closed for today, though.",
      },
      deli: {
        open: "It's open now, so grab one if you're hungry.",
        off: `It's closed on ${day}s, so come back another day if you can.`,
        later: "It opens at 10 am.",
        done: "It's closed for today, so come back another day.",
      },
      iroha: {
        open: "It's open now until 10 pm, so you could rent one for tonight.",
        off: `IROHA is closed on ${day}s, but if you're here another day, it's a fun way to dress up for onsen hopping.`,
        later: "It opens at 10:30 am.",
        done: "It's closed for tonight, but it's a fun way to dress up another day.",
      },
      fbyana: {
        open: "It's open now, until 11 tonight.",
        later: "It opens at 3 pm, together with the bath.",
        off: `It follows Yanagi-yu's hours, so it's closed today, on ${day}.`,
        done: "It's closed for tonight.",
      },
      fbichi: {
        open: "It's free and open every day from 7 in the morning until 11 at night, and there's a restroom right next to it.",
        later: "It opens at 7 in the morning.",
        done: "It's closed for tonight, but it opens again at 7 tomorrow morning.",
      },
      fbmoto: {
        open: "It's free and open all day and night, so it's a great place to rest your feet after the tour.",
      },
      egg: {
        open: "You can buy eggs at the shop right here, and if you want to try it, this is a great place to sit after the tour.",
        later: `The egg shop here opens at ${fmtH(s.at || 14)}, so you can come back and try it later.`,
        off: `One thing to know: the shop here that sells the eggs is closed on ${day}s, so today we can only look. If you're here another day, it's a fun snack.`,
        done: "The egg shop is closed for today, so we can only look.",
      },
    }[k] || {};
  return L[s.st] || "";
}
function shopCue(k, d) {
  const s = shopState(k, d),
    day = DOW[d.getDay()];
  return s.st === "open"
    ? `open now until ${fmtH(s.until)}`
    : s.st === "break"
      ? `on break, opens ${fmtH(s.at)}`
      : s.st === "later"
        ? `opens ${fmtH(s.at)}`
        : s.st === "off"
          ? `CLOSED today (${day})`
          : "closed for today";
}
function shopChip(k, d) {
  const s = SHOPS[k],
    c = shopCue(k, d);
  return [
    `${s.n.replace(/^the /, "").replace(/^./, (x) => x.toUpperCase())} ${c}`,
    shopState(k, d).st === "off" || shopState(k, d).st === "done" ? "closed" : "",
  ];
}
function crabLine(d) {
  if (inCrab(d))
    return "And you came at a great time, because it's crab season right now, so this whole street is full of fresh crab!";
  const n = daysToCrab(d);
  if (n === 1) return "And you came at a perfect time, because the season opens tomorrow, November 6!";
  if (n <= 30) return `The season opens on November 6, just ${n} days from now.`;
  return "It's not crab season right now, but it opens again every year on November 6.";
}
function crabCue(d) {
  if (inCrab(d)) return "in season NOW";
  const n = daysToCrab(d);
  return n === 1 ? "season opens TOMORROW, Nov 6" : `season opens Nov 6 (${n} days)`;
}
function crabChip(d) {
  return [
    inCrab(d)
      ? "Crab in season"
      : daysToCrab(d) === 1
        ? "Crab season opens tomorrow"
        : `Crab season opens Nov 6`,
  ];
}
function crabWrap(d) {
  if (inCrab(d)) return "And remember, it's crab season, so it's the perfect time for a crab dinner.";
  if (daysToCrab(d) === 1)
    return "And remember, crab season starts tomorrow, so if you're here another night, it's the perfect time for a crab dinner.";
  return "";
}
function ropeLine(d) {
  return ropewayDone(d) && !ropewayClosed(d)
    ? "It runs during the day, until about 5 pm, so it's a great thing to do tomorrow morning."
    : ropewayClosed(d)
      ? `The ropeway is closed today, since it's the ${ordinal(Math.ceil(d.getDate() / 7))} Thursday of the month, but it runs on other days.`
      : "It's running today, so if you have time, I really recommend it.";
}
function ropeCue(d) {
  return ropewayDone(d) && !ropewayClosed(d)
    ? "stopped for today (runs until about 5 pm)"
    : ropewayClosed(d)
      ? `CLOSED today (${ordinal(Math.ceil(d.getDate() / 7))} Thursday)`
      : "running today";
}
function viewSeason(d) {
  const m = d.getMonth();
  return m === 9 || m === 10
    ? ", especially with the autumn colors"
    : m === 3
      ? ", especially with the cherry blossoms"
      : m === 11 || m <= 1
        ? ", especially if there's snow"
        : "";
}
function openSummary(d) {
  const open = [],
    later = [],
    closed = [];
  let reno = [];
  BATH_ORDER.forEach((k) => {
    const s = bathState(k, d);
    if (s.st === "reno") reno.push(BATHS[k].n);
    else if (s.st === "open") open.push(BATHS[k].n);
    else if (s.st === "later") later.push(k);
    else closed.push(BATHS[k].n);
  });
  return { open, later, closed, reno };
}
function listJoin(a) {
  return a.length <= 1
    ? a.join("")
    : a.slice(0, -1).join(", ") + (a.length > 2 ? "," : "") + " and " + a[a.length - 1];
}
function openWrap(d) {
  const { open, later, closed, reno } = openSummary(d),
    day = DOW[d.getDay()];
  let t = "";
  if (closed.length) {
    t += `Since it's ${day}, ${listJoin(closed)} ${closed.length > 1 ? "are" : "is"} closed today`;
    if (reno.length) t += `, and ${listJoin(reno)} is under renovation`;
  } else {
    t += "All the bath houses are open today";
    if (reno.length) t += ` except ${listJoin(reno)}, which is under renovation`;
  }
  t += ". ";
  if (open.length)
    t += `${open.length === 1 ? "One bath house is" : `${["", "One", "Two", "Three", "Four", "Five", "Six"][open.length]} bath houses are`} open right now: ${listJoin(open)}. `;
  if (later.length)
    t += `${listJoin(later.map((k) => BATHS[k].n))} ${later.length > 1 ? "open" : "opens"} at ${fmtH(BATHS[later[0]].o)}. `;
  t += "They're open until 11 tonight, and the last entry is at 10:30.";
  return t;
}
function openWrapCue(d) {
  const { open, later, closed } = openSummary(d);
  return `${open.length} open now${later.length ? ` (+${later.map((k) => BATHS[k].n).join(", ")} from ${fmtH(BATHS[later[0]].o)})` : ""} · ${closed.length} closed today + Satono-yu (renovation)`;
}
function bathsNow(d) {
  const { open, later, closed } = openSummary(d);
  let t = `Open now: ${listJoin(open) || "none"}.`;
  if (later.length)
    t += ` ${listJoin(later.map((k) => BATHS[k].n))} ${later.length > 1 ? "open" : "opens"} at ${fmtH(BATHS[later[0]].o)}.`;
  t += ` Closed today: ${listJoin(closed.concat(["Satono-yu (renovation)"]))}.`;
  return t;
}
function konoNew(d) {
  return d >= new Date(2026, 9, 31) && d < new Date(2026, 11, 1)
    ? "Kono-yu just reopened on October 31 after six months of renovation, so it's a nice one to try."
    : "";
}

// resolve {tokens} for a stop
