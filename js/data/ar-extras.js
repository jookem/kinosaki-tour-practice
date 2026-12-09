/*
 * ar-extras.js: extra things to find in the AR camera
 *
 * What it does
 *   - MONUMENTS: the literary monuments (bungaku-hi) around town. Each shows as a purple label in AR.
 *     Tapping one shows who wrote it, when they came to Kinosaki, and what the stone says.
 *   - THEN_NOW: old photos taken at a spot. In AR the photo can be laid over the live camera
 *     ("then and now"), with a slider to fade between 1925 and today.
 *   - CROWD_URL: where the app reads how busy each bath house is (see tools/crowd-relay/README.md).
 *
 * How to change it by hand
 *   - Positions (lat, lng) marked "approx: true" were placed from written descriptions ("in front of
 *     Jizo-yu") and still need checking on the street. Stand at the stone, open Google Maps, long-press
 *     your blue dot to copy its coordinates, and paste them here. Then delete "approx: true".
 *   - poem: the words carved on the stone, in Japanese. Only include it when the author died 70+ years
 *     ago (their work is then free to quote). For newer authors, leave poem empty and describe it in en/ja.
 *   - tr: an English translation of the poem (ours, written for this app).
 *   - To add a monument, copy one { ... } block, give it a new k (short key, no spaces) and fill it in.
 *   - THEN_NOW photos live in img/then/. Keep the credit line: the Japan Meteorological Agency allows
 *     use of its 1925 photos as long as "気象庁提供" (provided by JMA) is shown.
 *   - CROWD_URL: paste the address of your crowd relay here, inside the quotes. Leave it "" to hide
 *     the crowd meters.
 */

const CROWD_URL = "https://kinosaki-crowd.tegamikureru.workers.dev/";

const MONUMENTS = [
  {
    k: "m_toson",
    au: ["Shimazaki Toson", "島崎藤村"],
    years: "1872–1943",
    lat: 35.62385,
    lng: 134.81345,
    approx: true,
    where: ["By the hot spring fountain at the station", "駅前の飲泉場のそば"],
    en: "Poet and novelist Shimazaki Toson came in 1927, two years after the earthquake, and wrote about the trip in his travel series San'in Miyage for the Osaka Asahi newspaper. The stone carries its opening lines. He wrote about a town being rebuilt: the sound of planes shaving new wood and the smell of fresh timber. Local guides like to start the literary walk here.",
    ja: "詩人・小説家の島崎藤村は、北但大震災から2年後の昭和2年（1927）に城崎を訪れ、紀行文「山陰土産」を大阪朝日新聞に連載しました。碑にはその書き出しが刻まれています。新しい木を削るかんなの音や木の香りなど、復興していく町の様子を書き残しました。文学碑めぐりはここから始めるのが定番です。",
    poem: "",
    tr: "",
  },
  {
    k: "m_shiratori",
    au: ["Shiratori Shogo", "白鳥省吾"],
    years: "1890–1973",
    lat: 35.62665,
    lng: 134.81262,
    approx: true,
    where: ["In front of Jizo-yu", "地蔵湯前"],
    en: "A poet of everyday people. His short song on this stone, from his travel book Ryojo Kaban, compares light snow melting in a girl's hair in Kinosaki to his own heart. In the early Showa years people sold crab at the foot of this bridge.",
    ja: "民衆詩の詩人。紀行文「旅情カバン」に収められた歌で、雪の城崎で娘の髪に溶ける淡雪を自分の心に重ねています。昭和の初めごろは、この橋のたもとで蟹を売る光景が見られました。",
    poem: "",
    tr: "",
  },
  {
    k: "m_tomita",
    au: ["Tomita Saika", "富田砕花"],
    years: "1890–1984",
    lat: 35.62628,
    lng: 134.8103,
    approx: true,
    where: ["In front of Yanagi-yu", "柳湯前"],
    en: "A Hyogo poet. His tanka here pictures an autumn afternoon in the hot spring town, with willow leaves falling while they're still green. Look up at the willows along the canal: that's the scene.",
    ja: "兵庫ゆかりの詩人・歌人。秋の昼下がりの温泉町で、まだ青いまま散る柳の葉を詠んだ歌です。川沿いの柳を見上げると、その景色がそのまま広がっています。",
    poem: "",
    tr: "",
  },
  {
    k: "m_yosano",
    au: ["Yosano Hiroshi and Akiko", "与謝野寛・晶子"],
    years: "1873–1935 / 1878–1942",
    lat: 35.62612,
    lng: 134.80965,
    approx: true,
    where: ["Beside Ichino-yu, near the foot bath", "一の湯横、足湯の近く"],
    en: "The famous poet couple stayed in Kinosaki in 1930 on a trip through the San'in region. The stone carries one tanka by each, in their own handwriting.",
    ja: "昭和5年（1930）、山陰を旅した夫妻が城崎に泊まったときの歌。夫婦それぞれの自筆の歌が並んで刻まれています。",
    poem: "ひと夜のみねて城の崎の湯の香りにも清くほのかに染むこころかな（寛）\n日没を円山川に見てもなほ夜明めきたり城の崎くれば（晶子）",
    tr: "Hiroshi: Though I sleep here only one night, my heart is touched, clean and faint, by the scent of Kinosaki's waters.\nAkiko: Even after watching the sun set on the Maruyama River, coming to Kinosaki feels like the break of dawn.",
  },
  {
    k: "m_nishinobo",
    au: ["Nishinobo Chikage", "西坊千影"],
    years: "Edo period",
    lat: 35.62588,
    lng: 134.8074,
    approx: true,
    where: ["In front of Goshono-yu", "御所の湯前"],
    en: "A haiku poet who visited in 1803, shown around by a haiku poet from Toyooka. The stone near Goshono-yu honors poets who came here in the Edo period, when Kinosaki was already a famous place for healing baths.",
    ja: "享和3年（1803）、豊岡の俳人に案内されて城崎を訪れた俳人。江戸時代、すでに湯治場として名高かった城崎に来た文人の一人です。",
    poem: "",
    tr: "",
  },
  {
    k: "m_yoshii",
    au: ["Yoshii Isamu", "吉井勇"],
    years: "1886–1960",
    lat: 35.62455,
    lng: 134.80575,
    approx: true,
    where: ["In front of Mandara-yu", "まんだら湯前"],
    en: "Tanka poet Yoshii Isamu came in the early 1930s, during years of wandering. His poem plays on the bath's name: Mandara (mandala) is a Buddhist word, so bathing here feels like bathing in the Buddha's mercy. It fits: Mandara-yu stands on the spring Dochi Shonin brought out with his prayers.",
    ja: "歌人・吉井勇は昭和の初め、放浪の旅の途中で城崎に立ち寄りました。「曼荼羅」という仏教の言葉にちなみ、この湯に入ることを仏の慈悲に浴することと詠んでいます。道智上人の祈りで湧いた湯とされる、まんだら湯にぴったりの歌です。",
    poem: "曼荼羅湯の名さへかしこしありがたき仏の慈悲に浴むと思へば",
    tr: "Even the name Mandara-yu fills me with awe: I think of it as bathing in the Buddha's mercy.",
  },
  {
    k: "m_suganuma",
    au: ["Suganuma Kien", "菅沼奇淵"],
    years: "Edo period",
    lat: 35.6261,
    lng: 134.80455,
    approx: true,
    where: ["In front of Kono-yu", "鴻の湯前"],
    en: "A haiku poet who stopped in Kinosaki in 1804 while traveling on foot through the San'in region. Kono-yu, the bath of the legendary stork, is a fitting place for a traveler's verse.",
    ja: "文化元年（1804）、山陰を行脚した際に城崎に立ち寄った俳人。コウノトリの伝説が残る鴻の湯の前に碑があります。",
    poem: "",
    tr: "",
  },
  {
    k: "m_arishima",
    au: ["Arishima Takeo", "有島武郎"],
    years: "1878–1923",
    lat: 35.62545,
    lng: 134.8044,
    approx: true,
    where: ["In front of the Yakushi-do hall, at the foot of Onsen-ji", "温泉寺薬師堂前"],
    en: "The novelist stopped here in April 1923 on his way back from a lecture in Tottori. A maid at his inn asked him to write something, and he gave her this tanka about the dunes at Hamasaka. He died that June, so this is one of his last poems.",
    ja: "大正12年（1923）4月、鳥取での講演の帰りに城崎に立ち寄りました。宿の仲居に頼まれて書き与えたのが、浜坂の砂丘を詠んだこの歌です。この年の6月に亡くなっており、晩年の一首です。",
    poem: "浜坂の遠き砂丘の中にして侘しき我を見出でけるかも",
    tr: "Far out among the dunes of Hamasaka, I found myself, so lonely.",
  },
  {
    k: "m_seishi",
    au: ["Yamaguchi Seishi", "山口誓子"],
    years: "1901–1994",
    lat: 35.6243,
    lng: 134.8007,
    approx: true,
    where: ["At Onsen-ji Temple", "温泉寺"],
    en: "One of the great modern haiku poets. His haiku here is about Onsen-ji's hidden Thousand-Armed Kannon: he sees the temple's new bamboo shoots reaching out like the Kannon's thousand hands.",
    ja: "近代俳句を代表する俳人。温泉寺の秘仏・千手観音にちなみ、今年伸びた竹にも観音の千の手があるようだと詠んでいます。",
    poem: "",
    tr: "",
  },
  {
    k: "m_kenko",
    au: ["Yoshida Kenko", "吉田兼好"],
    years: "c. 1283–1352",
    lat: 35.6219,
    lng: 134.7985,
    approx: true,
    where: ["Next to the ropeway's top station on Mt. Daishi", "大師山、ロープウェイ山頂駅のそば"],
    en: "The monk who wrote Essays in Idleness (Tsurezuregusa) is said to have come around 1331. He wrote this poem on his way home from the baths of Tajima in cherry blossom season, when he got caught in the rain.",
    ja: "「徒然草」の作者・兼好法師は、1331年ごろ城崎に来たと伝えられます。花の盛りに但馬の湯から帰る道で雨にあったときの歌です。",
    poem: "しほらしよ山かけ衣春雨に雫も花も匂ふたもとは",
    tr: "How lovely: my traveling robe in the spring rain, its sleeves fragrant with raindrops and with blossoms.",
  },
  {
    k: "m_ujo",
    au: ["Noguchi Ujo", "野口雨情"],
    years: "1882–1945",
    lat: 35.6256,
    lng: 134.808,
    approx: true,
    where: ["On Kiyamachi Street, in the middle of town", "木屋町通り（温泉街のほぼ中央）"],
    en: "Noguchi Ujo wrote the words to famous children's songs like Shabondama (Soap Bubbles) and Nanatsu no Ko. He also wrote Kinosaki Onsen Bushi, a folk song about the town, and its words are carved here. Locals say hardly anyone still knows the tune.",
    ja: "「シャボン玉」「七つの子」などの童謡で知られる詩人。本人が作詞した「城崎温泉節」が刻まれています。節もありますが、今では歌える人はほとんどいないそうです。",
    poem: "",
    tr: "",
  },
];

// Old photos for "then and now". img is in img/then/. extra: more photos shown under the main one.
const THEN_NOW = [
  {
    k: "t_ichi",
    lat: 35.62605,
    lng: 134.8094,
    approx: true,
    img: "img/then/jma1925_18.jpg",
    title: ["Ichino-yu after the 1925 fire", "1925年 大火の後の一の湯"],
    en: "On May 23, 1925, the North Tajima Earthquake hit just before noon and fire swept the town. Almost nothing was left standing, and 272 people died. This is what remained of Ichino-yu. Compare the rocks with the cliff behind the bath today. When the town rebuilt, Ichino-yu was one of the few buildings made of reinforced concrete, so it could never burn again, while the inns went back to wood to keep the old look.",
    ja: "大正14年（1925）5月23日、昼前に北但馬地震が起き、火災が町をのみこみました。建物はほとんど残らず、272人が亡くなりました。これが一の湯の焼け跡です。後ろの岩肌を、今の一の湯の裏の岩と見比べてください。復興では、一の湯は二度と燃えないよう鉄筋コンクリートで建て直され、旅館は昔の姿を残すため木造で再建されました。",
    credit: "Photo: 気象庁提供 (Japan Meteorological Agency)",
    extra: [
      ["img/then/jma1925_14.jpg", ["Kinosaki after the fire, 1925", "城崎町の焼け跡（1925年）"]],
      ["img/then/jma1925_15.jpg", ["Tents for survivors, 1925", "焼け跡の仮設テント（1925年）"]],
      ["img/then/jma1925_16.jpg", ["Paths through the ruins, 1925", "焼け跡を歩く人々（1925年）"]],
      ["img/then/jma1925_17.jpg", ["Rubble in town, 1925", "城崎町の焼け跡（1925年）"]],
      ["img/then/jma1925_19.jpg", ["Looking toward the mountains, 1925", "城崎町の焼け跡（1925年）"]],
    ],
  },
];
