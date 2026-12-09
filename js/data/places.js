/*
 * Places shown on the stop maps and used for directions, distances and location following.
 *
 * PINS: one entry per place
 *   k     short key used everywhere else (don't change it)
 *   c     the number/letter shown on the map, for example "3a"
 *   n     the name shown in the app
 *   lat, lng   position (copy from Google Maps: right-click a spot and click the numbers)
 *   pid   Google Maps place id, used for the "Map" and "Street View" buttons
 *
 * SHORT: shorter names for tight spaces, by key.
 *
 * How to change it by hand
 *   - To move a pin, replace lat and lng. To rename a place, change n (and SHORT if it's listed there).
 */

const PINS = [
  {
    k: "sta",
    c: "1a",
    n: "Station square",
    lat: 35.6237606,
    lng: 134.8136714,
    pid: "ChIJ2eGnhDvI_18Rje0B1J-k_Dg",
  },
  {
    k: "sato",
    c: "1b",
    n: "Satono-yu",
    lat: 35.6243057,
    lng: 134.8134918,
    pid: "ChIJKZkkDTvI_18RfHrtUQSKUaY",
  },
  { k: "oke", c: "2a", n: "Okesho", lat: 35.6251304, lng: 134.8126564, pid: "ChIJXz174jrI_18RQqO6H0vGaME" },
  {
    k: "mik",
    c: "2b",
    n: "Mikuni Dining",
    lat: 35.625295,
    lng: 134.812875,
    pid: "ChIJbagi4DrI_18RyT40H26lzoQ",
  },
  {
    k: "ueda",
    c: "2b",
    n: "Gyusho Ueda",
    lat: 35.6253175,
    lng: 134.812701,
    pid: "ChIJubwm4TrI_18Rs17rAfHzY5s",
  },
  {
    k: "deli",
    c: "2c",
    n: "Tajima Beef Deli",
    lat: 35.6259256,
    lng: 134.8127742,
    pid: "ChIJWS_4yTrI_18RKn5sWhmhXOM",
  },
  { k: "jizo", c: "3", n: "Jizo-yu", lat: 35.6267329, lng: 134.8126665, pid: "ChIJ88dyUiXI_18RuUateB2QY2M" },
  { k: "cree", c: "4a", n: "Creezan", lat: 35.6266095, lng: 134.8117409, pid: "ChIJI0jZrjrI_18Rt5HEKI_VxtE" },
  {
    k: "yana",
    c: "4c",
    n: "Yanagi-yu",
    lat: 35.6263381,
    lng: 134.8102833,
    pid: "ChIJa4ocdDDI_18RT9Ab6nK_uZs",
    note: "4b: the bridge is right beside it",
  },
  {
    k: "fbya",
    c: "4d",
    n: "Foot bath behind Yanagi-yu",
    lat: 35.6265196,
    lng: 134.810286,
    pid: "ChIJcZ-gAZ_J_18R_4EccMlm12A",
    note: "Lane on the left side of Yanagi-yu, at the back entrance",
  },
  {
    k: "fbic",
    c: "5b",
    n: "Ichino-yu foot bath",
    lat: 35.6261266,
    lng: 134.8098086,
    pid: "ChIJ48wbeTDI_18RbVZaJ-YQYuI",
  },
  {
    k: "ichi",
    c: "5",
    n: "Ichino-yu",
    lat: 35.6261765,
    lng: 134.8094851,
    pid: "ChIJGz-LezDI_18RiRGCeYcJUk4",
  },
  {
    k: "mina",
    c: "6a",
    n: "Minatoya",
    lat: 35.6261738,
    lng: 134.8091766,
    pid: "ChIJFZrW2XXJ_18RA5os4GF_iTw",
  },
  { k: "furu", c: "6b", n: "Furuya", lat: 35.6260998, lng: 134.8086027, pid: "ChIJu1VriTDI_18Rf5D65bGNeKs" },
  {
    k: "gosho",
    c: "7a",
    n: "Goshono-yu",
    lat: 35.6259467,
    lng: 134.8073683,
    pid: "ChIJadMk6zDI_18RzHfOwQbUkjw",
  },
  {
    k: "iroha",
    c: "7b",
    n: "IROHA",
    lat: 35.6257381,
    lng: 134.8072951,
    pid: "ChIJF8jdvzDI_18RhJFbzWPkpBo",
    note: "Building to the left of Goshono-yu as you face it",
  },
  {
    k: "kami",
    c: "8",
    n: "Kamiya straw craft",
    lat: 35.6254748,
    lng: 134.8080574,
    pid: "ChIJ7513izDI_18RPHvY6Sm4vms",
  },
  {
    k: "manda",
    c: "9",
    n: "Mandara-yu",
    lat: 35.6244801,
    lng: 134.8057161,
    pid: "ChIJndoAXTfI_18REWaew4MJpVM",
  },
  {
    k: "moto",
    c: "10a",
    n: "Motoyu (source, eggs)",
    lat: 35.6256658,
    lng: 134.804193,
    pid: "ChIJVWhx1zbI_18R7RGuPyPpGjU",
  },
  {
    k: "fbmo",
    c: "10a",
    n: "Motoyu foot bath",
    lat: 35.6256289,
    lng: 134.8041058,
    pid: "ChIJs7eCdBvJ_18RdTxaKnbTYwA",
  },
  { k: "kono", c: "10b", n: "Kono-yu", lat: 35.626154, lng: 134.8045278, pid: "ChIJZ7H6LTHI_18RzPm2Z7Xrww0" },
];

const SHORT = {
  sta: "Station square",
  sato: "Satono-yu",
  oke: "Okesho",
  mik: "Mikuni Dining",
  ueda: "Gyusho Ueda",
  deli: "Beef Deli",
  jizo: "Jizo-yu",
  cree: "Creezan",
  yana: "Yanagi-yu + bridge",
  ichi: "Ichino-yu",
  mina: "Minatoya",
  furu: "Furuya",
  gosho: "Goshono-yu",
  iroha: "IROHA",
  kami: "Kamiya",
  fbya: "Foot bath",
  fbic: "Foot bath",
  fbmo: "Foot bath",
  manda: "Mandara-yu",
  moto: "Motoyu",
  kono: "Kono-yu",
};
