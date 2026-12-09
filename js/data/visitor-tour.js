/*
 * Self-guided tour: what visitors read and hear at each stop, in English (en) and Japanese (ja).
 *
 * Each stop
 *   sid    the matching guide stop id in stops.js (used for the map and 3D view)
 *   pins   place keys from places.js. The first one is where location following looks for arrival.
 *   bath   (optional) bath house key, to show whether it's open today
 *   en/ja  t = title, sub = where to stand, say = paragraphs read aloud, one at a time
 *
 * Special words filled in from today's date
 *   {crab}   adds a line when it's crab season       {baths}   lists which bath houses are open today
 *
 * How to change it by hand
 *   - Edit the paragraphs in say. Keep each paragraph fairly short, since each is read as one piece.
 *   - Keep the English and Japanese versions saying the same thing.
 *
 * VBATHJ: Japanese names of the bath houses.
 */

const VTOUR = [
  {
    sid: "welcome",
    pins: ["sta"],
    en: {
      t: "Welcome to Kinosaki Onsen",
      sub: "Start outside Kinosaki Onsen Station, out of the taxi line.",
      say: [
        "Welcome to Kinosaki Onsen! This audio guide will walk you through the town in a little over an hour.",
        "We'll follow the willow-lined canal through the center of town, see several famous bath houses from the outside, hear a couple of old legends, taste the hot spring water, and finish near the ropeway, where you can watch eggs cooking in the hot spring.",
        "The streets are narrow and some have no sidewalk, so please keep to the side and watch for cars and bikes. There's a restroom here at the station.",
        "When you're ready, tap Next, or turn on Follow my location and the guide will move along with you.",
      ],
    },
    ja: {
      t: "城崎温泉へようこそ",
      sub: "城崎温泉駅の前、タクシー乗り場から少し離れた場所から始めます。",
      say: [
        "城崎温泉へようこそ。この音声ガイドが、約1時間ちょっとで温泉街をご案内します。",
        "柳並木の川沿いを歩きながら、有名な外湯をいくつか外から見学し、昔の伝説を聞き、温泉の湯を味わって、最後はロープウェイの近くで温泉たまごを作る様子を見ます。",
        "道が狭く、歩道のない所もあるので、端を歩き、車や自転車に気をつけてください。トイレは駅にあります。",
        "準備ができたら「次へ」を押すか、「現在地に合わせて進む」をオンにすると、歩く場所に合わせてガイドが進みます。",
      ],
    },
  },

  {
    sid: "s1",
    pins: ["sta", "sato"],
    bath: "sato",
    en: {
      t: "Station square and Satono-yu",
      sub: "In the square in front of the station. Look for the wooden case full of geta sandals.",
      say: [
        "Kinosaki Onsen has been a hot spring town for about 1,300 years. Around 3,500 people live here, but visitors come from all over Japan and the world.",
        "The heart of the town is its seven public bath houses, called sotoyu. People say the whole town is one big ryokan: the station is the entrance, the streets are the hallways, and the bath houses are the baths. All seven are tattoo-friendly, and there are also free foot baths around town. No towel or ticket needed, just roll up your pants.",
        "Now look for the wooden case of geta, the wooden sandals. Each pair was presented by one of the ryokans in town to welcome guests. Every ryokan has its own geta and yukata, so tonight you can tell which inn people are staying at.",
        "The large building next to the station is Satono-yu, the bath house closest to the station.",
      ],
    },
    ja: {
      t: "駅前広場とさとの湯",
      sub: "駅前の広場で、下駄がたくさん並んだ木のケースを探してください。",
      say: [
        "城崎温泉は、約1300年の歴史を持つ温泉街です。人口は約3500人ですが、日本中、そして世界中から観光客が訪れます。",
        "町の中心は、外湯と呼ばれる7つの公衆浴場です。「町全体がひとつの大きな旅館」と言われ、駅が玄関、道が廊下、外湯がお風呂にあたります。7つの外湯はすべてタトゥーOKで、町には無料の足湯もあります。タオルもチケットもいりません。",
        "木のケースに並んでいるのは下駄です。町の旅館がそれぞれ奉納したもので、お客さまを歓迎する印です。旅館ごとに下駄と浴衣が違うので、夜になると、どの宿に泊まっているかが分かります。",
        "駅の隣の大きな建物は、駅から一番近い外湯、さとの湯です。",
      ],
    },
  },

  {
    sid: "s2",
    pins: ["oke", "mik", "ueda", "deli"],
    en: {
      t: "Station Street: crab and Tajima beef",
      sub: "Walk north up Station Street. Look for the fish market with blue awnings and a carved octopus.",
      say: [
        "You'll notice a lot of seafood restaurants on this street. The Sea of Japan is very close, so the fish here is about as fresh as it gets.",
        "Kinosaki is famous for two local delicacies. The first is Matsuba crab, a kind of snow crab that can only be caught from November to March. {crab} In winter, people travel here from all over Japan just to eat it.",
        "The second is Tajima beef. You've probably heard of Kobe beef. Here's something most people don't know: Kobe beef actually comes from Tajima cattle, and they're raised right here in this region.",
        "If you'd like a taste without a full dinner, the butcher shop Gyusho Ueda sells Tajima beef croquettes and skewers to go, and a little further up, the Tajima Beef Delicatessen makes beef buns that are perfect for walking.",
      ],
    },
    ja: {
      t: "駅通り：カニと但馬牛",
      sub: "駅通りを北へ。青いひさしと、タコの彫刻がある鮮魚店が目印です。",
      say: [
        "この通りには海鮮料理の店がたくさんあります。日本海がすぐ近くなので、魚がとても新鮮です。",
        "城崎には有名な名物が二つあります。一つ目は松葉ガニ。ズワイガニの一種で、11月から3月までしか獲れません。{crab}冬になると、このカニを食べるために全国から人が訪れます。",
        "二つ目は但馬牛です。神戸ビーフは聞いたことがあるかもしれません。実は、神戸ビーフのもとになるのは但馬牛で、まさにこの地域で育てられています。",
        "気軽に味わいたいなら、精肉店の牛匠 上田では但馬牛コロッケや串を持ち帰りで買えます。少し先の但馬牛デリカテッセンの肉まんも、食べ歩きにぴったりです。",
      ],
    },
  },

  {
    sid: "s3",
    pins: ["jizo"],
    bath: "jizo",
    en: {
      t: "Jizo-yu",
      sub: "Stand across from the entrance so you can see the whole building.",
      say: [
        "This is Jizo-yu, the first bath house on our walk. Look at its shape: it was designed to look like a Japanese lantern, welcoming travelers into town. The stone lantern in front of the entrance is its symbol.",
        "Now look at the windows. They're hexagons, shaped like the basalt rock at Genbudo, a famous rock formation near here.",
        "Do you see the little shrine by the entrance? It's for Jizo, a deity who protects travelers and children. The story goes that long ago, a Jizo statue came up out of the hot spring source right here, and that's how the bath got its name: Jizo's bath.",
        "Because of Jizo, the water here is said to protect children and families, and it's the most family-friendly bath in town.",
        "Next, we turn onto the main street, the most famous view in Kinosaki.",
      ],
    },
    ja: {
      t: "地蔵湯",
      sub: "入口の向かい側に立つと、建物全体がよく見えます。",
      say: [
        "こちらが最初の外湯、地蔵湯です。建物の形を見てください。旅人を町に迎える灯籠の形をイメージして設計されました。入口の前の石灯籠が、この外湯のシンボルです。",
        "窓にも注目してください。六角形になっていて、近くの玄武洞の玄武岩の形を表しています。",
        "入口の横の小さなお堂は、旅人と子どもを守るお地蔵さまのものです。昔、この源泉からお地蔵さまが湧き出たという言い伝えがあり、それが「地蔵湯」の名前の由来です。",
        "お地蔵さまにちなんで、ここのお湯は子どもや家族を守ると言われ、町で一番ファミリー向けの外湯です。",
        "次は、城崎で一番有名な景色、大通りへ向かいます。",
      ],
    },
  },

  {
    sid: "s4",
    pins: ["yana", "cree", "fbya"],
    bath: "yana",
    en: {
      t: "The canal and Yanagi-yu",
      sub: "Walk west along the willow-lined canal to the stone bridge beside Yanagi-yu.",
      say: [
        "In 1925, a big earthquake destroyed almost all of Kinosaki. Afterward, everyone in town worked together to rebuild it and bring back its traditional charm. That's why the town looks the way it does today.",
        "Notice that the buildings on the main road are no more than three stories tall. That rule protects the landscape. Most businesses here are small, family-run ryokans and shops, about 74 ryokans in all.",
        "The stone bridge here, with the willows and the canal, is one of the best photo spots in town. Take your time.",
        "This small bath house is Yanagi-yu, named after the willow trees. Yanagi means willow. It's the smallest bath house in town, and people say it's the hottest, though every bath is kept at about 41 degrees Celsius. The high ceiling and cypress wood make it feel hotter. It's said to be good for fertility and childbirth.",
        "Here's a little secret: take the lane on the left side of Yanagi-yu, and you'll find a tiny foot bath at its back entrance.",
      ],
    },
    ja: {
      t: "川沿いの道と柳湯",
      sub: "柳並木の川沿いを西へ歩き、柳湯の横の石橋まで進みます。",
      say: [
        "1925年、大きな地震で城崎の町はほぼすべて焼けてしまいました。その後、町の人たちが力を合わせて、昔ながらの温泉街の姿を取り戻しました。今の町並みはそのおかげです。",
        "大通りの建物が3階建てまでに抑えられていることに気づきましたか。景観を守るための決まりです。町のお店のほとんどは家族経営で、旅館は約74軒あります。",
        "柳と川と石橋が並ぶこの場所は、町で一番の写真スポットのひとつです。ゆっくり撮影してください。",
        "この小さな外湯が柳湯です。「柳」の名前の通り、柳の木にちなんでいます。町で一番小さく、一番熱いと言われますが、実はどの外湯も約41度に保たれています。高い天井とヒノキの香りで熱く感じるのです。子宝・安産のご利益があると言われています。",
        "ちょっとした秘密です。柳湯の左側の路地を入ると、裏口に小さな足湯があります。",
      ],
    },
  },

  {
    sid: "s5",
    pins: ["ichi", "fbic"],
    bath: "ichi",
    en: {
      t: "Ichino-yu",
      sub: "In front of the long cream building with the curved entrance roof.",
      say: [
        "This is Ichino-yu. Does the building remind you of anything? It was designed to look like a kabuki theater.",
        "In 1734, a famous doctor named Kagawa Shutoku visited and said this was the best hot spring bath in all of Japan, because of its healing effects. Ichi means number one, so the name stuck. Inside, there's an unusual open-air cave bath.",
        "Ichino-yu is said to bring success in your studies and safety while driving. After the 1925 earthquake, it was one of the few buildings rebuilt in concrete, so it could act as a firebreak for the town.",
        "Across the street, by the bridge, is a hot spring drinking fountain. All seven bath houses use the same water, rich in sodium, calcium, and chloride. Try a sip if you like. Fair warning: it's salty!",
        "Next to Ichino-yu is a free foot bath, open from 7 in the morning until 11 at night, with a restroom right beside it.",
      ],
    },
    ja: {
      t: "一の湯",
      sub: "曲線の屋根の入口がある、クリーム色の長い建物の前です。",
      say: [
        "こちらが一の湯です。建物を見て、何かに似ていると思いませんか。歌舞伎の芝居小屋をイメージして造られました。",
        "1734年、名医の香川修徳がここを訪れ、その効能から「日本一の湯」と称えました。それが「一の湯」の名前の由来です。中には珍しい洞窟風呂があります。",
        "一の湯は、合格祈願と交通安全のご利益があると言われています。1925年の地震の後、町の防火帯になるよう、数少ないコンクリート造りで再建された建物のひとつです。",
        "通りの向かい、橋のたもとには飲泉場があります。7つの外湯はすべて同じ源泉を使っていて、ナトリウム、カルシウム、塩化物を多く含みます。よければ少し飲んでみてください。ちなみに、しょっぱいです。",
        "一の湯の隣には無料の足湯があり、朝7時から夜11時まで利用できます。すぐ横にトイレもあります。",
      ],
    },
  },

  {
    sid: "s6",
    pins: ["mina", "furu"],
    en: {
      t: "Yunosato Street shops",
      sub: "Walk west from Ichino-yu along the shopping street.",
      say: [
        "This is the best street for souvenirs. Minatoya, right next to Ichino-yu, is a long-running sweets shop with local Japanese sweets, some only sold in certain seasons.",
        "A little further on, Furuya has original and very cute Kinosaki goods, a good place to pick up gifts.",
        "One tip: most shops close around 5 pm so people can go back to their ryokan for dinner. Many open again around 7 and stay open until about 9. So after dinner, put on your yukata and come back out. There are retro arcades with old-style games, and they're a lot of fun to play in a yukata.",
      ],
    },
    ja: {
      t: "湯の里通りのお店",
      sub: "一の湯から西へ、商店街を歩きます。",
      say: [
        "ここはお土産選びに一番の通りです。一の湯のすぐ隣のみなとやは老舗のお菓子屋さんで、季節限定のものもある地元の和菓子が並びます。",
        "少し先のふるやには、オリジナルのかわいい城崎グッズがあり、プレゼント選びにおすすめです。",
        "ひとつアドバイスです。多くのお店は夕方5時ごろにいったん閉まり、お客さんは旅館で夕食をとります。夜7時ごろにまた開き、9時ごろまで営業する店が多いです。夕食の後は浴衣で町に出てみてください。昔ながらのゲームがある射的やレトロな遊技場もあり、浴衣で遊ぶととても楽しいです。",
      ],
    },
  },

  {
    sid: "s7",
    pins: ["gosho", "iroha"],
    bath: "gosho",
    en: {
      t: "Goshono-yu and IROHA",
      sub: "In front of the long open colonnade with the tall gate roof in the middle.",
      say: [
        "This is Goshono-yu, the most popular bath house in town. It was modeled after the Kyoto Imperial Palace. Walk under the colonnade and you'll see the pond and the stone steps leading up to the entrance.",
        "Goshono-yu has a large open-air bath with a beautiful waterfall. It's said to bring luck in love and protection against fire.",
        "The building just to the left of Goshono-yu, as you face it, is IROHA. It rents colorful yukata in lots of patterns, and the staff will help you put one on. If you'd like something bright for photos, this is the place.",
      ],
    },
    ja: {
      t: "御所の湯といろは",
      sub: "中央に門のような屋根がある、長い回廊の前です。",
      say: [
        "こちらは町で一番人気の外湯、御所の湯です。京都御所をモデルに造られました。回廊の下に入ると、池とその先の入口へ続く石段が見えます。",
        "御所の湯には、美しい滝のある大きな露天風呂があります。縁結びと火除けのご利益があると言われています。",
        "御所の湯に向かって左隣の建物は、浴衣レンタルのいろはです。色とりどりの柄の浴衣を借りられ、着付けも手伝ってもらえます。写真映えする浴衣を着たいなら、ここがおすすめです。",
      ],
    },
  },

  {
    sid: "s8",
    pins: ["kami"],
    en: {
      t: "Kiyamachi-koji and straw craft",
      sub: "Outside Kamiya Mingei, where you can see straw craft in the window.",
      say: [
        "This is Kamiya Mingei, and this delicate work is straw craft, called mugiwara zaiku. It began here in Kinosaki around 1720.",
        "Artisans take wheat straw, dye it, flatten it, and cut it into tiny pieces. Then they glue the pieces onto boxes, rings, bells, and other objects to make these patterns. The shine you see is the natural gloss of the straw catching the light.",
        "Here's the amazing part: today there are only four artisans in all of Japan who can make this craft, and all four live in Kinosaki. Mr. Kamiya, who runs this shop, is the third generation of his family to do it.",
        "Nearby, Kiyamachi-koji is a small lane of shops styled like the approach to a shrine, in front of Shisho Shrine.",
      ],
    },
    ja: {
      t: "木屋町小路と麦わら細工",
      sub: "かみや民芸店の前。ショーウィンドウに麦わら細工が見えます。",
      say: [
        "こちらはかみや民芸店。この繊細な工芸品は麦わら細工といい、1720年ごろに城崎で始まりました。",
        "職人が麦わらを染めて平らにのばし、細かく切って、箱や指輪、鈴などに貼り付けて模様を作ります。光って見えるのは、麦わらそのものの自然なつやです。",
        "驚くことに、今この技術を持つ職人は日本で4人しかおらず、4人とも城崎に住んでいます。このお店のご主人の神谷さんは、家業を継いで3代目です。",
        "近くの木屋町小路は、四所神社の前にある、参道をイメージした小さなお店の並ぶ小路です。",
      ],
    },
  },

  {
    sid: "s9",
    pins: ["manda"],
    bath: "manda",
    en: {
      t: "Mandara-yu: the first hot spring",
      sub: "In front of Mandara-yu, the cream building with green-edged roofs.",
      say: [
        "This is the most important legend in Kinosaki.",
        "About 1,300 years ago, a Buddhist monk named Dochi Shonin came to Kinosaki. One day he received an oracle from a god, telling him to pray for 1,000 days to bring happiness to the people of the town. So he prayed, day after day, for almost three years. And when he finished, hot spring water burst out of the ground, right where Mandara-yu stands today. This was the very first hot spring in Kinosaki.",
        "Because of that, people say the water here can grant your dearest wish. But there's a catch: only one wish, the most important wish of your whole life. So choose carefully!",
        "In the old days, you couldn't just walk into the baths. First you climbed up to Onsenji temple, on the mountain behind you, to pray and thank Dochi Shonin. You can still visit it by ropeway.",
      ],
    },
    ja: {
      t: "まんだら湯：最初の温泉",
      sub: "緑のふちどりの屋根の、クリーム色の建物の前です。",
      say: [
        "ここは、城崎で一番大切な伝説の場所です。",
        "約1300年前、道智上人というお坊さんが城崎にやって来ました。ある日、神さまから「町の人々の幸せのために千日間祈りなさい」というお告げを受け、約3年間、毎日祈り続けました。そして祈りを終えたとき、ちょうど今のまんだら湯の場所から温泉が湧き出しました。これが城崎で最初の温泉です。",
        "そのため、ここのお湯は一番の願いをかなえてくれると言われています。ただし、かなうのは一生に一度の、一番大切な願いひとつだけ。よく考えて選んでください。",
        "昔は、すぐにお風呂に入ることはできませんでした。まず後ろの山の温泉寺にお参りし、道智上人に感謝してから入浴したそうです。温泉寺には今もロープウェイで行けます。",
      ],
    },
  },

  {
    sid: "s10",
    pins: ["moto", "fbmo", "kono"],
    bath: "kono",
    en: {
      t: "Motoyu, onsen eggs, and Kono-yu",
      sub: "The little square by the ropeway, with the foot bath and the fenced egg basin.",
      say: [
        "This is Motoyu, the hot spring source. The water comes out at about 81 degrees Celsius, so be careful if you touch it.",
        "In the basin here you can make onsen tamago, hot spring eggs. Put the eggs in a net, lower them into the water, and wait about 11 minutes for soft-boiled eggs. The shop nearby sells eggs, and there's a free foot bath right next to it, perfect for resting your feet.",
        "The last bath house is Kono-yu. Kou means stork. The legend says this hot spring was found when people saw an oriental white stork healing its wounds in the water. Kono-yu is said to bring a happy marriage and a long life.",
        "The oriental white stork is the symbol of Toyooka. By 1971, wild storks had disappeared from Japan. People here changed how they farm so the rice fields could support storks again, bred them, and released them. Today there are about 300 storks flying in Japan.",
        "The ropeway goes up Mt. Daishi, with a beautiful view from the top. Halfway up you can stop at Onsenji, the temple from the Dochi Shonin story.",
      ],
    },
    ja: {
      t: "元湯、温泉たまご、鴻の湯",
      sub: "ロープウェイ近くの小さな広場。足湯と、柵で囲まれた温泉たまごの湯つぼがあります。",
      say: [
        "ここは元湯、温泉の源泉です。お湯は約81度で湧き出ているので、触るときは気をつけてください。",
        "この湯つぼでは温泉たまごが作れます。たまごをネットに入れてお湯に沈め、約11分待つと半熟たまごの出来上がりです。たまごは近くのお店で買えます。隣には無料の足湯もあり、足を休めるのにぴったりです。",
        "最後の外湯は鴻の湯です。「鴻」はコウノトリのこと。コウノトリが傷をいやしているのを見て、この温泉が見つかったという伝説があります。夫婦円満と不老長寿のご利益があると言われています。",
        "コウノトリは豊岡のシンボルです。1971年、野生のコウノトリは日本から姿を消しました。豊岡の人々は、コウノトリが暮らせるように田んぼの農法を変え、人工繁殖して野生に戻しました。今では約300羽が日本の空を飛んでいます。",
        "ロープウェイは大師山の山頂まで上がり、頂上からの眺めは格別です。途中で、道智上人の伝説の温泉寺にも立ち寄れます。",
      ],
    },
  },

  {
    sid: "wrap",
    pins: ["moto"],
    en: {
      t: "Tips for tonight",
      sub: "End of the walk. Find a quiet spot near the ropeway or the foot bath.",
      say: [
        "That's the end of the tour. Here are a few tips for tonight.",
        "{baths}",
        "If you're staying at a ryokan, ask at check-in for your yumepa, a pass to all the public bath houses that you can use as many times as you like. On a day trip, you can buy a day pass at any bath house.",
        "Before heading out, check the Bath House Crowd Status on the Visit Kinosaki website to see how busy each bath is.",
        "Thank you for walking with us. Enjoy your evening in Kinosaki, and have a great soak!",
      ],
    },
    ja: {
      t: "今夜のためのヒント",
      sub: "ツアーはここで終わりです。ロープウェイか足湯の近くの静かな場所でどうぞ。",
      say: [
        "これでツアーは終わりです。今夜のためのヒントをいくつかご紹介します。",
        "{baths}",
        "旅館に泊まる方は、チェックインのときに「ゆめぱ」をもらいましょう。外湯すべてに何度でも入れるパスです。日帰りの方は、どの外湯でも1日券を買えます。",
        "出かける前に、Visit Kinosakiのウェブサイトで外湯の混雑状況を確認すると便利です。",
        "ご参加ありがとうございました。城崎の夜を楽しんで、ゆっくり温泉につかってください。",
      ],
    },
  },
];

const VBATHJ = {
  sato: "さとの湯",
  jizo: "地蔵湯",
  yana: "柳湯",
  ichi: "一の湯",
  gosho: "御所の湯",
  manda: "まんだら湯",
  kono: "鴻の湯",
};
