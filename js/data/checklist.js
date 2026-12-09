/*
 * My Kinosaki: a checklist of things for the guide to experience personally, with space for their own line.
 *
 * Each item
 *   k         saved key (don't change it once guides have started using the app)
 *   g         group heading, for example "Bath houses" or "Food"
 *   n         the text shown
 *   noteOnly  true for items that are just a note to fill in, with no checkbox
 *
 * How to change it by hand
 *   - Add an item by copying a line and giving it a new, unique k.
 */

const MINE = [
  { k: "bath_jizo", g: "Bath houses", n: "Jizo-yu" },
  { k: "bath_yana", g: "Bath houses", n: "Yanagi-yu" },
  { k: "bath_ichi", g: "Bath houses", n: "Ichino-yu (cave bath)" },
  { k: "bath_gosho", g: "Bath houses", n: "Goshono-yu (waterfall)" },
  { k: "bath_manda", g: "Bath houses", n: "Mandara-yu (make your one wish)" },
  { k: "bath_kono", g: "Bath houses", n: "Kono-yu" },
  { k: "bath_sato", g: "Bath houses", n: "Satono-yu (after the renovation)" },
  { k: "footbath", g: "Bath houses", n: "A foot bath (try the hidden one behind Yanagi-yu)" },
  { k: "favbath", g: "Bath houses", n: "My favorite bath, and why", noteOnly: true },
  { k: "beef", g: "Food", n: "Tajima beef: a restaurant, a croquette, or a beef bun" },
  { k: "crab", g: "Food", n: "Matsuba crab (November 6 to March)" },
  { k: "eggs", g: "Food", n: "Onsen eggs at Motoyu" },
  { k: "sweets", g: "Food", n: "A local sweet (Minatoya or a cafe)" },
  { k: "ropeway", g: "Sights", n: "Ropeway to the top of Mt. Daishi" },
  { k: "onsenji", g: "Sights", n: "Onsenji temple and the Kannon story" },
  { k: "genbudo", g: "Sights", n: "Genbudo Park basalt columns" },
  { k: "storks", g: "Sights", n: "Storks at Toshima wetland or the Stork Park" },
  { k: "sunset", g: "Sights", n: "Sunset on the coast (Hiyoriyama or Kinosaki Marine World)" },
  { k: "straw", g: "Culture", n: "Straw craft: a Kamiya workshop or the Strawcraft Museum" },
  { k: "yukata", g: "Culture", n: "Walk the town at night in yukata (IROHA rental)" },
  { k: "arcade", g: "Culture", n: "A retro arcade game in yukata" },
  { k: "shops", g: "Culture", n: "My favorite souvenir shop" },
  { k: "firstvisit", g: "My lines", n: "My first time in Kinosaki", noteOnly: true },
  { k: "recs", g: "My lines", n: "My picks: one restaurant and one cafe", noteOnly: true },
];
