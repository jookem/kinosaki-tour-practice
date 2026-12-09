/*
 * 3. Tour content helpers
 *
 * What it does
 *   - resolve(): fills in {tokens} in the script with live information, for example {bath:jizo},
 *     {finish} (the finish time), {myname} and {aboutme} (from My Kinosaki).
 *   - chipsFor(): makes the status badges at the top of each stop.
 *   - STOPMAP: which places to highlight on each stop's map ("here") and which place comes next ("next").
 *   - PHOTOS: which photos (in the img folder) appear on each stop.
 *   - Google Maps, Street View and walking-direction links for a place.
 *
 * How to change it by hand
 *   - To add a {token}, add a case to the switch in resolve().
 *   - To change a stop's photos, edit its list in PHOTOS (file names in the img folder, or a web address).
 *   - To change what a stop's map highlights, edit its entry in STOPMAP (keys from data/places.js).
 */

// resolve() fills in {tokens} in the script, for example today's closed baths or the guide's own name.
function resolve(text, i) {
  if (typeof text !== "string" || text.indexOf("{") < 0) return text;
  const d = stopTime(i);
  return text
    .replace(/\{(\w+)(?::(\w+))?\}/g, (m, f, a) => {
      switch (f) {
        case "bath":
          return bathLine(a, d);
        case "bathcue":
          return bathCue(a, d);
        case "shop":
          return shopLine(a, d);
        case "shopcue":
          return shopCue(a, d);
        case "crab":
          return crabLine(d);
        case "crabcue":
          return crabCue(d);
        case "crabwrap":
          return crabWrap(d);
        case "ropeway":
          return ropeLine(d);
        case "ropecue":
          return ropeCue(d);
        case "viewseason":
          return viewSeason(d);
        case "finish":
          return fmtClock(stopTime(stopIdx("wrap") + 1));
        case "at":
          return fmtClock(d);
        case "openwrap":
          return openWrap(d);
        case "openwrapcue":
          return openWrapCue(d);
        case "bathsnow":
          return bathsNow(d);
        case "konoNew":
          return konoNew(d);
        case "day":
          return DOW[d.getDay()];
        case "myname":
          return ((mine._me && mine._me.name) || "").trim() || "[your name]";
        case "aboutme":
          return (
            ((mine._me && mine._me.about) || "").trim() ||
            "[One line about you: where you're from and your link to Toyooka. Add it in My Kinosaki.]"
          );
        default:
          return m;
      }
    })
    .replace(/\s{2,}/g, " ")
    .trim();
}
function chipsFor(s, i) {
  const d = stopTime(i);
  return (s.chips || []).map((c) => {
    if (typeof c === "string") {
      const [f, a] = c.split(":");
      if (f === "bath") return bathChip(a, d);
      if (f === "shop") return shopChip(a, d);
      if (f === "crab") return crabChip(d);
      if (f === "ropeway")
        return ropewayClosed(d)
          ? ["Ropeway closed today", "closed"]
          : ropewayDone(d)
            ? ["Ropeway stopped for today", "closed"]
            : ["Ropeway running"];
      return [c];
    }
    return c;
  });
}

const STOPMAP = {
  day: { here: [], next: "sta" },
  welcome: { here: ["sta"], next: "sato" },
  s1: { here: ["sta", "sato"], next: "oke" },
  s2: { here: ["oke", "mik", "ueda", "deli"], next: "jizo" },
  s3: { here: ["jizo"], next: "cree" },
  s4: { here: ["cree", "yana", "fbya"], next: "ichi" },
  s5: { here: ["ichi", "fbic"], next: "mina" },
  s6: { here: ["mina", "furu"], next: "gosho" },
  s7: { here: ["gosho", "iroha"], next: "kami" },
  s8: { here: ["kami"], next: "manda" },
  s9: { here: ["manda"], next: "moto" },
  s10: { here: ["moto", "fbmo", "kono"], next: null },
  wrap: { here: ["moto", "kono"], next: null },
};
const PHOTOS = {
  // Wikimedia Commons photos (free to use with the credit shown) fill in until our own photos are taken.
  // To use your own photo instead, put it in img/ and replace the long address with its file name
  // (without .jpg), like "s04_1". Keep "Photo: ..." credits on any Commons photo you keep.
  sta: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/View_in_front_of_Kinosaki-Onsen_Station.JPG/960px-View_in_front_of_Kinosaki-Onsen_Station.JPG",
      "1a · Station square · Photo: そらみみ, CC BY-SA 3.0, Wikimedia Commons",
    ],
    ["s04_2", "1a · Geta display at the station"],
  ],
  sato: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Kinosaki_satonoyu01_2048.jpg/960px-Kinosaki_satonoyu01_2048.jpg",
      "1b · Satono-yu · Photo: 663highland, CC BY 2.5, Wikimedia Commons",
    ],
  ],
  oke: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Kinosaki_Station_Street_2026-02_ac_%282%29.jpg/960px-Kinosaki_Station_Street_2026-02_ac_%282%29.jpg",
      "2a · Crab on display along Station Street · Photo: Asturio Cantabrio, CC BY-SA 4.0, Wikimedia Commons",
    ],
  ],
  deli: [["s05_2", "2c · Tajima Beef Delicatessen (beef buns)"]],
  jizo: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Kinosaki_jizoyu2048.jpg/960px-Kinosaki_jizoyu2048.jpg",
      "3 · Jizo-yu · Photo: 663highland, CC BY 2.5, Wikimedia Commons",
    ],
  ],
  cree: [["s08_2", "4a · Toyooka bag (Toyooka Kaban) logo"]],
  yana: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Kinosaki_yanagiyu2048.jpg/960px-Kinosaki_yanagiyu2048.jpg",
      "4c · Yanagi-yu · Photo: 663highland, CC BY 2.5, Wikimedia Commons",
    ],
    ["s08_1", "4b · Bridge and willows by Yanagi-yu"],
  ],
  ichi: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Kinosaki1noyu01_2816.jpg/960px-Kinosaki1noyu01_2816.jpg",
      "5 · Ichino-yu · Photo: 663highland, CC BY 2.5, Wikimedia Commons",
    ],
    ["s10_2", "5 · Hot spring drinking fountain"],
  ],
  iroha: [["s09_1", "7b · Yukata in Kinosaki"]],
  gosho: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Kinosaki-Onsen_Gosho-no-yu.jpg/960px-Kinosaki-Onsen_Gosho-no-yu.jpg",
      "7a · Goshono-yu · Photo: MaedaAkihiko, CC0, Wikimedia Commons",
    ],
  ],
  kami: [["s12_2", "8 · Straw craft at Kamiya"]],
  manda: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Kinosaki_mandarayu2816.jpg/960px-Kinosaki_mandarayu2816.jpg",
      "9 · Mandara-yu · Photo: 663highland, CC BY-SA 4.0, Wikimedia Commons",
    ],
    ["s13_1", "9 · Wooden ladle from the Onsenji story"],
  ],
  moto: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Kinosaki_Onsen_Motoyu_ac.jpg/960px-Kinosaki_Onsen_Motoyu_ac.jpg",
      "10a · Motoyu, the hot spring source · Photo: Asturio Cantabrio, CC BY-SA 4.0, Wikimedia Commons",
    ],
    ["s14_2", "10a · Onsen egg basin"],
  ],
  kono: [
    [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Kinosaki_konoyu1920.jpg/960px-Kinosaki_konoyu1920.jpg",
      "10b · Kono-yu · Photo: 663highland, CC BY 2.5, Wikimedia Commons",
    ],
  ],
};
// a photo name is either a file in img/ (without .jpg) or a full web address
const photoSrc = (name) => (/^https?:/.test(name) ? name : `img/${name}.jpg`);
const pin = (k) => PINS.find((p) => p.k === k);
function distDir(a, b) {
  const R = 6371000,
    toR = (x) => (x * Math.PI) / 180,
    dLat = toR(b.lat - a.lat),
    dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  const d = 2 * R * Math.asin(Math.sqrt(h));
  const y = Math.sin(dLng) * Math.cos(toR(b.lat)),
    x =
      Math.cos(toR(a.lat)) * Math.sin(toR(b.lat)) -
      Math.sin(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.cos(dLng);
  const brg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const dirs = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
  return {
    m: Math.round(d / 10) * 10,
    dir: dirs[Math.round(brg / 45) % 8],
    min: Math.max(1, Math.round(d / 70)),
  };
}
const gmaps = (p) =>
  `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}&query_place_id=${p.pid}`;
const gstreet = (p) => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${p.lat},${p.lng}`;
const gdir = (p) =>
  `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&destination_place_id=${p.pid}&travelmode=walking`;
let mapWhole = false;
