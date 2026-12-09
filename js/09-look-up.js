/*
 * 9. Look up: places along the route, with live open/closed status
 *
 * What it does
 *   - Search and category filters for the places in data/lookup-places.js.
 *   - CATWORDS, KINDWORDS, NAMEWORDS: everyday words guests use, so "hungry" finds restaurants
 *     and "atm" finds the convenience stores.
 *   - lookStatus(): open now / opens at / closed, from each place's hours.
 *   - "More places": extra listings for the whole town and the wider area (WK and D7 are hour helpers).
 *   - Suggestions: ready answers from data/suggestions.js.
 *
 * How to change it by hand
 *   - Add search words to CATWORDS or KINDWORDS. Change filter buttons in LCATS.
 */

BATH_ORDER.forEach((k) => {
  const p = pin(k) || pin(k === "sato" ? "sato" : k);
  if (!p) return;
  LOOKUP.push({
    n: BATHS[k].n,
    c: "Bath houses",
    k: "Public bath",
    lat: p.lat,
    lng: p.lng,
    pid: p.pid,
    tel: "",
    pl: null,
    h: null,
    bath: k,
    note: BATHS[k].reno
      ? "Closed for renovation."
      : `Open ${fmtH(BATHS[k].o)} to 11 pm, last entry 10:30. Closed ${DOW[BATHS[k].off]}s. 800 yen, or free with a yumepa.`,
  });
});
[
  [
    "fbya",
    "Yanagi-yu foot bath (hidden)",
    "fbyana",
    "Lane on the left side of Yanagi-yu, at its back entrance. Fits 2 or 3 people.",
  ],
  ["fbic", "Ichino-yu foot bath", "fbichi", "Free. Restroom right next to it."],
  ["fbmo", "Motoyu foot bath", "fbmoto", "Free, next to the hot spring source and egg basin."],
].forEach(([pk, n, sk, note]) => {
  const p = pin(pk);
  if (p)
    LOOKUP.push({
      n,
      c: "Bath houses",
      k: "Foot bath",
      lat: p.lat,
      lng: p.lng,
      pid: p.pid,
      tel: "",
      pl: null,
      h: null,
      shop: sk,
      note,
    });
});
[
  [
    "cree",
    "Creezan",
    "Shops",
    "Bags + cafe",
    "shop",
    "Handcrafted Toyooka bags downstairs. Cafe and bar upstairs with a canal view (you can see the koi): Tajima beef burgers like teriyaki with egg, and a chestnut dessert. Stop 4a.",
    "bags handbag purse wallet leather kaban toyooka burger hamburger lunch cafe",
  ],
  [
    "ueda",
    "Gyusho Ueda",
    "Food & drink",
    "Tajima beef butcher",
    "shop",
    "Tajima beef butcher: the premium beef croquette (about 900 yen), beef sushi, skewers, and made-to-order beef bento for the train. Stop 2b.",
    "beef wagyu kobe tajima croquette korokke skewer bento takeout snack meat",
  ],
  [
    "deli",
    "Tajima Beef Delicatessen",
    "Food & drink",
    "Takeout",
    "shop",
    "Tajima beef buns (crab buns too, often sold out), croquettes and karaage to go. Stop 2c.",
    "beef buns bao croquette snack takeout tajima",
  ],
  [
    "mina",
    "Minatoya",
    "Shops",
    "Japanese sweets",
    "shop",
    "Long-running Japanese sweets shop next to Ichino-yu. Known for tokkosui, a flat bean-paste sweet that goes well with green tea. Stop 6a.",
    "sweets wagashi mochi daifuku tokkosui souvenir gift snack dessert",
  ],
  [
    "iroha",
    "IROHA",
    "Shops",
    "Yukata rental",
    "shop",
    "Yukata rental and sales, with sizes for tall guests. Staff match the obi and dress you. Also tabi socks, wallets and small gifts. Building to the left of Goshono-yu. Stop 7b.",
    "yukata kimono rental dress clothes photos tabi obi tall",
  ],
].forEach(([k, n, c, kind, _, note, kw]) => {
  const p = pin(k);
  if (p && !LOOKUP.some((x) => x.pid === p.pid))
    LOOKUP.push({
      n,
      c,
      k: kind,
      lat: p.lat,
      lng: p.lng,
      pid: p.pid,
      tel: "",
      pl: null,
      h: null,
      shop: k,
      note,
      kw,
    });
});
// everyday words guests use, by category and by type
const CATWORDS = {
  "Food & drink": "food eat restaurant lunch dinner meal hungry drink",
  "Cafes & sweets": "cafe coffee tea sweets dessert ice cream snack",
  Shops: "shop shopping souvenir gift omiyage buy store",
  Stay: "ryokan hotel inn stay sleep accommodation lodging hostel guesthouse",
  "Bath houses": "bath onsen hot spring soak sotoyu",
  Services: "help service",
  Sights: "see visit sightseeing attraction",
};
const KINDWORDS = {
  Seafood: "crab fish seafood sashimi kani",
  Sushi: "sushi fish",
  "Steak / Tajima beef": "beef steak wagyu meat tajima kobe",
  Izakaya: "izakaya drinks beer sake bar",
  Bar: "bar drinks beer sake alcohol nightlife",
  "Convenience store": "convenience store konbini snacks drinks",
  "Post office / ATM": "atm cash money bank post mail",
  "Tourist info": "information help map toilet restroom luggage",
  Supermarket: "supermarket groceries food drinks",
  "Bike shop": "bike bicycle cycling rental genbudo",
  "Foot bath": "foot bath ashiyu free toilet restroom",
  Ropeway: "ropeway cable car view mountain",
  Temple: "temple shrine buddhist",
};
const NAMEWORDS = {
  "FamilyMart Kinosaki-Onsen Store": "atm cash money toilet restroom 24 hours",
  "LAWSON Kinosaki-Yushima Store": "atm cash money toilet restroom 24 hours",
  "Gubigabu (Kinosaki Brewery)": "beer craft brewery pizza pasta vegetarian western",
  "Kinosaki Cycling (城崎サイクリング)": "bike bicycle rental",
  "KINOSAKI PETIT GUIDED TOUR with EV BIKEorTUKTUK": "tour ebike tuktuk",
  "Kinosaki Ashiyu Cafe": "foot bath",
  "Furuya Product Store": "souvenir gift",
  "Kamiya Straw Craft": "straw craft souvenir gift workshop",
  "Kinosaki Strawcraft Museum": "straw craft workshop",
  "Teratani Sake Shop KANETATSU": "sake liquor",
  "Soft Kobo Soft Serve Ice Cream": "ice cream soft serve",
};
const LCATS = ["All", "Food & drink", "Cafes & sweets", "Shops", "Stay", "Bath houses", "Services", "Sights"];
let lookCat = "All",
  lookOpen = false,
  lookQ = "";
function distM(a, b) {
  const R = 6371000,
    t = (x) => (x * Math.PI) / 180,
    dLat = t(b.lat - a.lat),
    dLng = t(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function nearestStop(p) {
  let best = null,
    bd = 1e9;
  PINS.forEach((q) => {
    const d = distM(p, q);
    if (d < bd) {
      bd = d;
      best = q;
    }
  });
  return best;
}
function lookStatus(x, now) {
  if (x.bath) {
    const s = bathState(x.bath, now);
    return s.st === "open"
      ? ["Open now · until 11 pm", "ok"]
      : s.st === "later"
        ? [`Opens ${fmtH(s.at)} today`, ""]
        : s.st === "reno"
          ? ["Closed (renovation)", "no"]
          : s.st === "off"
            ? [`Closed today (${DOW[now.getDay()]})`, "no"]
            : ["Closed for tonight", "no"];
  }
  if (x.shop) {
    const s = shopState(x.shop, now);
    return s.st === "open"
      ? [`Open now${s.until < 24 ? " · until " + fmtH(s.until) : ""}`, "ok"]
      : s.st === "off"
        ? [`Closed today (${DOW[now.getDay()]})`, "no"]
        : s.st === "later" || s.st === "break"
          ? [`Opens ${fmtH(s.at)}`, ""]
          : ["Closed for today", "no"];
  }
  if (!x.h) return x.c === "Stay" ? ["", ""] : ["Hours not listed", ""];
  const iv = x.h[now.getDay()];
  if (iv === null || iv === undefined) return ["Hours not listed", ""];
  if (!iv.length) return [`Closed today (${DOW[now.getDay()]})`, "no"];
  const h = hrs(now);
  for (const [a, b] of iv) {
    if (h >= a && h < b) return [`Open now${b < 24 ? " · until " + fmtH(b) : " · 24 hours"}`, "ok"];
  }
  const nx = iv.find(([a]) => a > h);
  return nx ? [`Closed now · opens ${fmtH(nx[0])}`, ""] : ["Closed for today", "no"];
}
function hoursToday(x, now) {
  if (!x.h) return "";
  const iv = x.h[now.getDay()];
  if (!iv) return "";
  if (!iv.length) return "Closed today";
  return iv.map(([a, b]) => (a === 0 && b === 24 ? "Open 24 hours" : `${fmtH(a)} to ${fmtH(b)}`)).join(", ");
}
function lookHTML() {
  if (lookSugg !== null) return suggHTML();
  const now = new Date(),
    here =
      STOPMAP[STOPS[idx].id] && STOPMAP[STOPS[idx].id].here[0]
        ? pin(STOPMAP[STOPS[idx].id].here[0])
        : pin("sta");
  const q = lookQ.trim().toLowerCase();
  let items = LOOKUP.map((x) => ({ x, d: distM(here, x), st: lookStatus(x, now) }))
    .filter((o) => lookCat === "All" || o.x.c === lookCat)
    .filter((o) => {
      if (!q) return true;
      const hay = (
        o.x.n +
        " " +
        o.x.k +
        " " +
        o.x.note +
        " " +
        o.x.c +
        " " +
        (o.x.kw || "") +
        " " +
        (CATWORDS[o.x.c] || "") +
        " " +
        (KINDWORDS[o.x.k] || "") +
        " " +
        (NAMEWORDS[o.x.n] || "")
      ).toLowerCase();
      return q.split(/\s+/).every((w) => {
        const ws = w.replace(/s$/, "");
        return hay.includes(w) || (ws.length > 2 && hay.includes(ws));
      });
    })
    .filter((o) => !lookOpen || o.st[1] === "ok")
    .map((o) => {
      if (q) {
        const sh = (
          o.x.n +
          " " +
          o.x.k +
          " " +
          o.x.note +
          " " +
          (o.x.kw || "") +
          " " +
          (NAMEWORDS[o.x.n] || "")
        ).toLowerCase();
        o.r = q.split(/\s+/).every((w) => {
          const ws = w.replace(/s$/, "");
          return sh.includes(w) || (ws.length > 2 && sh.includes(ws));
        })
          ? 0
          : 1;
      } else o.r = 0;
      return o;
    })
    .sort((a, b) => a.r - b.r || a.d - b.d);
  const rows = items
    .map(({ x, d, st }) => {
      const ns = nearestStop(x),
        ht = hoursToday(x, now);
      return `<div class="lk"><div class="lktop"><span class="lkname">${esc(x.n)}</span>${st[0] ? `<span class="pill ${st[1] === "no" ? "closed" : st[1] === "ok" ? "" : "time"}">${esc(st[0])}</span>` : ""}</div>
    <div class="lkmeta">${esc([x.k || x.c, x.pl ? "¥".repeat(x.pl) : "", x.c === "Day trips" ? "outside town" : `near ${ns.c} ${SHORT[ns.k] || ns.n}`, d >= 1000 ? `${(d / 1000).toFixed(1)} km from here` : `${Math.round(d / 10) * 10} m from here`].filter(Boolean).join(" · "))}</div>
    ${x.note ? `<p class="lknote">${esc(x.note)}</p>` : ""}
    ${ht ? `<div class="lkmeta">Today: ${esc(ht)}</div>` : ""}
    <div class="sublinks">${x.tel ? `<button class="sublink copytel" data-tel="${esc(x.tel)}">${esc(x.tel.replace("+81 ", "0"))}</button>` : ""}<a class="sublink" href="${gmaps(x)}" target="_blank" rel="noopener">Map</a><a class="sublink" href="${gstreet(x)}" target="_blank" rel="noopener">Street View</a><a class="sublink" href="${gdir(x)}" target="_blank" rel="noopener">Walk there</a></div></div>`;
    })
    .join("");
  return `${rows || `<p class="where">Nothing matches. Try another word or category.</p>`}`;
}
function renderLook() {
  document.getElementById("lkList").innerHTML = lookHTML();
  document
    .querySelectorAll("#lkCats .chipbtn")
    .forEach((b) => b.setAttribute("aria-pressed", lookSugg === null && b.dataset.c === lookCat));
  document
    .querySelectorAll("#lkSugg .chipbtn")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.i === lookSugg));
  document.getElementById("lkOpen").setAttribute("aria-pressed", lookOpen);
  const st = STOPS[idx];
  document.getElementById("lkFrom").textContent =
    lookSugg !== null
      ? "Suggested picks. Open/closed is for right now."
      : `Sorted by distance from ${st.eyebrow}: ${st.title}. Open/closed is for right now.`;
}
const lk = document.getElementById("look");
document.getElementById("openLook").onclick = () => {
  stopSpeech();
  lk.hidden = false;
  renderLook();
  document.getElementById("lkQ").focus();
};
document.getElementById("closeLook").onclick = () => {
  lk.hidden = true;
};
// ---- More places: whole town and the wider area (Google Maps data) ----
const WK = (...a) => a; // hours helper: [Sun..Sat] intervals
const D7 = (iv) => [iv, iv, iv, iv, iv, iv, iv];
[
  // Food & drink
  {
    n: "Okotsu Ramen Tanuki",
    c: "Food & drink",
    k: "Ramen",
    lat: 35.625321,
    lng: 134.8080229,
    pid: "ChIJQfiWm37J_18RwOyJVKoUD9g",
    tel: "+81 796-32-0190",
    pl: 2,
    h: [
      [
        [12, 15],
        [17.5, 21],
      ],
      [
        [12, 15],
        [17.5, 21],
      ],
      [
        [12, 15],
        [17.5, 21],
      ],
      [],
      [
        [12, 15],
        [17.5, 21],
      ],
      [
        [12, 15],
        [17.5, 21],
      ],
      [
        [12, 15],
        [17.5, 21],
      ],
    ],
    note: "Ramen with duck chashu, plus vegetarian options. Off Kiyamachi-koji.",
    kw: "ramen noodles duck vegetarian lunch dinner",
  },
  {
    n: "Akimikan Kinosaki",
    c: "Food & drink",
    k: "Izakaya / ramen",
    lat: 35.6259992,
    lng: 134.808711,
    pid: "ChIJw6KkwQDJ_18R8YEZWJsGQMA",
    tel: "+81 796-20-1439",
    pl: 2,
    h: [
      [
        [12, 14],
        [17, 23.5],
      ],
      [
        [12, 14],
        [17, 23.5],
      ],
      [],
      [],
      [
        [12, 14],
        [17, 23.5],
      ],
      [[17, 23.5]],
      [
        [12, 14],
        [17, 23.5],
      ],
    ],
    note: "Small izakaya and ramen shop run by a friendly couple. Crab fried rice, ramen. Open late, good after onsen hopping.",
    kw: "ramen izakaya crab fried rice late night dinner beer",
  },
  {
    n: "Umineko (Miyamasa Ramen)",
    c: "Food & drink",
    k: "Ramen",
    lat: 35.6311991,
    lng: 134.8164948,
    pid: "ChIJZYGr8CXI_18RyI6hDnzb73o",
    tel: "+81 796-32-3702",
    pl: 2,
    h: [[[18, 24]], [[18, 24]], [], [], [[18, 24]], [[18, 24]], [[18, 24]]],
    note: "Tiny local ramen bar about 10 minutes' walk along the river from town. Late night, cash only, 9 seats. Try the salt butter ramen.",
    kw: "ramen noodles late night local cash",
  },
  {
    n: "YOL",
    c: "Food & drink",
    k: "Italian / Spanish",
    lat: 35.625389,
    lng: 134.8124965,
    pid: "ChIJr7nGz6fJ_18RV8WG2pFwExI",
    tel: "+81 80-1997-8622",
    pl: 2,
    h: [[[18, 23]], [], [[18, 23]], [[18, 23]], [[18, 23]], [[18, 23]], [[18, 23]]],
    note: "Italian and Spanish dishes: pasta, paella, crab croquettes. Open later than most places. English-speaking owner.",
    kw: "italian spanish pasta paella western dinner late night wine",
  },
  {
    n: "PARADI",
    c: "Cafes & sweets",
    k: "Bakery cafe",
    lat: 35.6248901,
    lng: 134.8074443,
    pid: "ChIJySjXZOTJ_18RO220xI56ERo",
    tel: "",
    pl: 2,
    h: [[[9, 16]], [[9, 16]], [[9, 16]], [[9, 16]], [], [[9, 16]], [[9, 16]]],
    note: "Bakery cafe by a creek: croissants, quiche, and a breakfast plate. Small, so seats fill up.",
    kw: "bakery bread croissant breakfast coffee pastry",
  },
  {
    n: "UTSUROI CAFE",
    c: "Cafes & sweets",
    k: "Cafe",
    lat: 35.6247774,
    lng: 134.804869,
    pid: "ChIJC8_ghfvJ_18RXybaDpKcP6Q",
    tel: "+81 796-32-2045",
    pl: 2,
    h: [[[8, 15.5]], [[8, 15.5]], [[8, 15.5]], [[8, 15.5]], [], [[8, 15.5]], [[8, 15.5]]],
    note: "Cafe and art gallery near the ropeway end of town. Western breakfast sets and good lattes.",
    kw: "breakfast coffee latte matcha gallery",
  },
  {
    n: "Bakery Lupinus",
    c: "Cafes & sweets",
    k: "Bakery",
    lat: 35.6254187,
    lng: 134.8067362,
    pid: "ChIJlSOHUAbJ_18Rrm-Y1DYY5ak",
    tel: "",
    pl: 1,
    h: [[[9.5, 17]], [], [], [], [[9.5, 17]], [[9.5, 17]], [[9.5, 17]]],
    note: "Small bakery with Tajima beef sandwiches and sweet buns.",
    kw: "bakery bread sandwich beef snack takeout",
  },
  {
    n: "D-NECCA cafe bar",
    c: "Cafes & sweets",
    k: "Cafe / bar",
    lat: 35.6265216,
    lng: 134.8134492,
    pid: "ChIJe4yUg2rJ_18RauwrrRLi0kw",
    tel: "+81 796-20-1306",
    pl: 2,
    h: [[[9, 24]], [[9, 24]], [[9, 24]], [[9, 24]], [], [[9, 24]], [[9, 24]]],
    note: "Friendly cafe by day and bar at night: lattes, omurice, French toast. Smoking allowed after 5 pm.",
    kw: "coffee latte breakfast omurice bar late night drinks smoking",
  },
  // Services
  {
    n: "Shinonome coin laundry",
    c: "Services",
    k: "Laundromat",
    lat: 35.6283537,
    lng: 134.8161309,
    pid: "ChIJpw7IoTvJ_18RLTnF1_Mwf0g",
    tel: "+81 796-32-2411",
    pl: null,
    h: D7([[6, 22]]),
    note: "Self-service laundry with washer-dryers and a change machine. Coins only.",
    kw: "laundry laundromat washing clothes",
  },
  {
    n: "Oda Pharmacy",
    c: "Services",
    k: "Pharmacy",
    lat: 35.6266165,
    lng: 134.8116519,
    pid: "ChIJ7__HqDrI_18Rb9njhnJwxm0",
    tel: "+81 796-32-2385",
    pl: null,
    h: [[], [[11, 17]], [[11, 17]], [[11, 17]], [[11, 17]], [[11, 17]], [[11, 17]]],
    note: "Pharmacy on the main street near Creezan.",
    kw: "pharmacy medicine drugstore sick health",
  },
  {
    n: "Asami Clinic (浅見医院)",
    c: "Services",
    k: "Clinic",
    lat: 35.624619,
    lng: 134.811484,
    pid: "ChIJXTMVUzrI_18RxC5g2uVeZsg",
    tel: "+81 796-32-2610",
    pl: null,
    h: [
      [],
      [
        [9, 12.5],
        [16.5, 19],
      ],
      [
        [9, 12.5],
        [16.5, 19],
      ],
      [
        [9, 12.5],
        [16.5, 19],
      ],
      [[9, 12]],
      [
        [9, 12.5],
        [16.5, 19],
      ],
      [[9, 12]],
    ],
    note: "Local doctor's clinic. Staff use a translation device and are known for helping foreign visitors. For emergencies, call 119.",
    kw: "doctor clinic hospital sick medical health emergency",
  },
  {
    n: "Zentan Taxi",
    c: "Services",
    k: "Taxi",
    lat: 35.5435721,
    lng: 134.8147848,
    pid: "ChIJwXV7gGzE_18Rlrc3cjeexkk",
    tel: "+81 796-22-5211",
    pl: null,
    h: null,
    note: "Local taxi company you can call. Taxis also wait at Kinosaki Onsen Station.",
    kw: "taxi cab car ride",
  },
  // Further afield
  {
    n: "Genbudo Park",
    c: "Day trips",
    k: "Nature",
    lat: 35.5885216,
    lng: 134.8050594,
    pid: "ChIJFy-lKSPG_18RerLHEX-VzzY",
    tel: "+81 796-22-4774",
    pl: null,
    h: D7([[9, 17]]),
    note: "Huge columns of basalt from a volcano 1.6 million years ago. About 20 minutes by bike. Small entry fee, English exhibit, free umbrella loan.",
    kw: "genbudo cave basalt rocks nature geology bike",
  },
  {
    n: "Hachigoro Toshima Wetland",
    c: "Day trips",
    k: "Stork watching",
    lat: 35.6183153,
    lng: 134.8180552,
    pid: "ChIJZ-HYSBTI_18RJRXo3N9b9JE",
    tel: "+81 796-20-8560",
    pl: null,
    h: [[[9, 17]], [[9, 17]], [], [[9, 17]], [[9, 17]], [[9, 17]], [[9, 17]]],
    note: "Wetland with an observation hut and telescopes, and staff who help you spot storks. Short bike ride south of the station.",
    kw: "stork birds wetland nature bike birdwatching",
  },
  {
    n: "Stork Park (Konotori no Sato)",
    c: "Day trips",
    k: "Stork park",
    lat: 35.5515256,
    lng: 134.8542286,
    pid: "ChIJleruqq3G_18RMwqnkRSPbfk",
    tel: "+81 796-23-5666",
    pl: null,
    h: [[[9, 17]], [], [[9, 17]], [[9, 17]], [[9, 17]], [[9, 17]], [[9, 17]]],
    note: "See the storks up close and learn how they were saved. Free entry (donations welcome). In Toyooka city; easiest by taxi or car, buses are infrequent.",
    kw: "stork birds park museum free toyooka",
  },
  {
    n: "Kinosaki Marine World",
    c: "Day trips",
    k: "Aquarium",
    lat: 35.6555561,
    lng: 134.8246145,
    pid: "ChIJH8FDRkO2_18RZNSIArj2i88",
    tel: "+81 796-28-2300",
    pl: null,
    h: D7([[9.5, 16.5]]),
    note: "Aquarium on the coast with dolphin, sea lion, and walrus shows. You can catch a fish and have it cooked as tempura. Bus from the station. Great for families or a rainy day.",
    kw: "aquarium dolphin sea lion walrus kids family rain fishing",
  },
  {
    n: "Hiyoriyama Coast",
    c: "Day trips",
    k: "Scenic coast",
    lat: 35.6558707,
    lng: 134.8260192,
    pid: "ChIJR_B-bs63_18RvND1Oty16_E",
    tel: "",
    pl: null,
    h: D7([[0, 24]]),
    note: "Rocky coastline next to Marine World, facing a small island tied to the Urashima Taro folktale. Lovely at sunset.",
    kw: "sea coast view sunset ocean photo",
  },
  {
    n: "Takeno Beach",
    c: "Day trips",
    k: "Beach",
    lat: 35.6611155,
    lng: 134.7644218,
    pid: "ChIJxxcK8va1_18RBJs1bT2diAY",
    tel: "",
    pl: null,
    h: null,
    note: "Clean sandy beach one train stop from Kinosaki (trains are infrequent). Best in summer; there's an onsen near the beach.",
    kw: "beach swim sea summer train",
  },
  {
    n: "Izushi Castle Town",
    c: "Day trips",
    k: "Historic town",
    lat: 35.4621719,
    lng: 134.8743402,
    pid: "ChIJFa5tttnn_18R3K2XVSOqJr0",
    tel: "+81 796-52-4806",
    pl: null,
    h: null,
    note: "Old castle town known for Izushi soba served on small plates, and the Shinkoro clock tower. About an hour away by train and bus.",
    kw: "izushi castle soba history day trip",
  },
  {
    n: "Toyooka Bag Street",
    c: "Day trips",
    k: "Shopping street",
    lat: 35.5433935,
    lng: 134.8238528,
    pid: "ChIJEZQwfA3E_18R16wkExTrmDU",
    tel: "+81 796-22-2089",
    pl: null,
    h: null,
    note: "Street of bag makers in central Toyooka. Some shops close on certain weekdays, so check before going.",
    kw: "bags kaban leather shopping toyooka",
  },
].forEach((x) => {
  if (!LOOKUP.some((y) => y.pid === x.pid)) LOOKUP.push(x);
});
// better notes for places already in the list
[
  [
    "Masuya",
    "Family-run soba and udon shop with crab rice bowls, vegetarian options, and an English menu. Cash only.",
    "soba udon noodles vegetarian crab lunch",
  ],
  [
    "GINA Pizza Sakaba",
    "Tiny Neapolitan-style pizza bar with small pizzas. One of the easiest places for vegetarians. Evenings.",
    "pizza vegetarian italian dinner",
  ],
  [
    "OKU",
    "Breakfast and coffee spot with English-speaking staff. They can adjust dishes for allergies and diets.",
    "breakfast coffee latte allergies vegetarian",
  ],
].forEach(([n, note, kw]) => {
  const x = LOOKUP.find((y) => y.n === n);
  if (x) {
    if (!x.note) x.note = note;
    else x.note = note;
    x.kw = (x.kw || "") + " " + kw;
  }
});
if (!LCATS.includes("Day trips")) LCATS.splice(LCATS.indexOf("Sights") + 1, 0, "Day trips");
CATWORDS["Day trips"] = "day trip outside excursion nearby area";

let lookSugg = null;
function suggHTML() {
  const now = new Date(),
    sg = SUGG[lookSugg];
  return (
    `<div class="hook" style="margin-bottom:6px"><div class="label">Suggestion</div><p class="hookpic">${esc(sg.q)}</p></div>` +
    sg.picks
      .map(([n, why]) => {
        const x = LOOKUP.find((y) => y.n === n);
        if (!x) return "";
        const st = lookStatus(x, now),
          ns = nearestStop(x);
        return `<div class="lk"><div class="lktop"><span class="lkname">${esc(x.n)}</span>${st[0] ? `<span class="pill ${st[1] === "no" ? "closed" : st[1] === "ok" ? "" : "time"}">${esc(st[0])}</span>` : ""}</div>
    <p class="lknote"><b>${esc(why)}</b></p><div class="lkmeta">${esc([x.k || x.c, x.c === "Day trips" ? "outside town" : `near ${ns.c} ${SHORT[ns.k] || ns.n}`].join(" · "))}</div>
    <div class="sublinks">${x.tel ? `<button class="sublink copytel" data-tel="${esc(x.tel)}">${esc(x.tel.replace("+81 ", "0"))}</button>` : ""}<a class="sublink" href="${gmaps(x)}" target="_blank" rel="noopener">Map</a><a class="sublink" href="${gstreet(x)}" target="_blank" rel="noopener">Street View</a><a class="sublink" href="${gdir(x)}" target="_blank" rel="noopener">Directions</a></div></div>`;
      })
      .join("")
  );
}

document.getElementById("lkSugg").innerHTML = SUGG.map(
  (g, i) => `<button class="chipbtn sugg" data-i="${i}">${esc(g.q)}</button>`
).join("");
document.getElementById("lkSugg").addEventListener("click", (e) => {
  const b = e.target.closest(".chipbtn");
  if (!b) return;
  lookSugg = +b.dataset.i;
  lookQ = "";
  document.getElementById("lkQ").value = "";
  renderLook();
  document.getElementById("lkList").scrollIntoView({ block: "start" });
});
document.getElementById("lkCats").innerHTML = LCATS.map(
  (c) => `<button class="chipbtn" data-c="${c}">${c}</button>`
).join("");
document.getElementById("lkCats").addEventListener("click", (e) => {
  const b = e.target.closest(".chipbtn");
  if (!b) return;
  lookCat = b.dataset.c;
  lookSugg = null;
  renderLook();
});
document.getElementById("lkOpen").onclick = () => {
  lookOpen = !lookOpen;
  lookSugg = null;
  renderLook();
};
document.getElementById("lkQ").addEventListener("input", (e) => {
  lookQ = e.target.value;
  lookSugg = null;
  renderLook();
});
document.getElementById("lkList").addEventListener("click", (e) => {
  const b = e.target.closest(".copytel");
  if (!b) return;
  const t = b.dataset.tel.replace("+81 ", "0");
  const done = () => {
    const o = b.textContent;
    b.textContent = "Copied";
    setTimeout(() => (b.textContent = o), 1200);
  };
  try {
    navigator.clipboard.writeText(t).then(done, () => {});
  } catch (err) {}
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lk.hidden) lk.hidden = true;
});

setMode(mode);
