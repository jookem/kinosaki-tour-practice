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
 *   - To change a stop's photos, edit its list in PHOTOS (file names in the img folder).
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
  sta: [["s04_2", "1a · Geta display at the station"]],
  sato: [["s04_1", "1b · Satono-yu"]],
  deli: [["s05_2", "2c · Tajima Beef Delicatessen (beef buns)"]],
  jizo: [["s06_1", "3 · Jizo-yu, the lantern-shaped building"]],
  cree: [["s08_2", "4a · Toyooka bag (Toyooka Kaban) logo"]],
  yana: [
    ["s08_1", "4b · Bridge and willows by Yanagi-yu"],
    ["s07_1", "4c · Yanagi-yu"],
  ],
  ichi: [
    ["s10_1", "5 · Ichino-yu"],
    ["s10_2", "5 · Hot spring drinking fountain"],
  ],
  iroha: [["s09_1", "7b · Yukata in Kinosaki"]],
  gosho: [["s11_1", "7a · Goshono-yu"]],
  kami: [["s12_2", "8 · Straw craft at Kamiya"]],
  manda: [["s13_1", "9 · Wooden ladle from the Onsenji story"]],
  moto: [
    ["s14_1", "10a · Hot spring source"],
    ["s14_2", "10a · Onsen egg basin"],
  ],
};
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
