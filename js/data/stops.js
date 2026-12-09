/*
 * The guide script for every stop.
 *
 * Each stop is built from short helper calls, one per kind of block:
 *   S([...])            script lines the guide says ("‖" = pause, *word* = emphasis)
 *   ASK("...")          a question for the group
 *   STORY("...", key)   a prompt for the guide's own story
 *   NOTE("...")         a note for the guide only
 *   WALK("...")         the line that leads the group to the next stop
 *   OPT(label, [...])   an optional story; DEEP(label, [...]) a longer one for interested groups
 *   TELL([...])         talking points; CHAT([...]) small-talk ideas; LBL("...") a section label
 *   INTERESTS(), GNOTES()  the guest interests picker and guest notes box
 * {tokens} such as {bath:jizo} or {finish} are filled in from today's date (see resolve() in 03-tour-content.js).
 *
 * What each stop has
 *   id        short name used by the map, 3D view and flashcards (don't change it)
 *   eyebrow   small label above the title (for example "Stop 3")
 *   title     the stop's name
 *   min, by   how many minutes to spend here, and the target clock time to leave (from the tour start)
 *   where     where the guide should stand
 *   cues      short reminders shown in Cues view
 *   chips     live status badges, for example "bath:jizo" shows whether Jizo-yu is open today
 *   blocks    the script, made from the helpers above
 *
 * How to change it by hand
 *   - Edit the words inside the quotes. Keep the commas between items and the brackets around lists.
 *   - To add a line to a stop, copy an existing S([...]) or ASK("...") line and change the text.
 *   - To reorder stops, move a whole { ... } stop block. The map and 3D view follow the id, not the order.
 */

const S = (t) => ({ t: "say", x: t }),
  ASK = (t) => ({ t: "ask", x: t }),
  STORY = (t, key) => ({ t: "story", x: t, key }),
  NOTE = (t, l) => ({ t: "note", x: t, l }),
  WALK = (t) => ({ t: "walk", x: t }),
  OPT = (l, t, tags) => ({ t: "opt", l, x: t, tags }),
  LBL = (t) => ({ t: "lbl", x: t }),
  DEEP = (l, t, src, tags) => ({ t: "deep", l, x: t, src, tags }),
  CHAT = (t) => ({ t: "chat", x: t }),
  TELL = (t) => ({ t: "tell", x: t }),
  INTERESTS = () => ({ t: "interests", x: "-" }),
  GNOTES = () => ({ t: "gnotes", x: "-" });

// STOPS: one entry per screen of the guide script, in tour order.
//   title, where (where to stand), by (target time), map (which places to show), blocks (the script).
//   Block types: say (script lines; "‖" means pause, *word* means emphasis), ask (question for guests),
//   story (your own story prompt), opt / deep (optional stories), tell (talking points), note (guide-only note),
//   walk (line that leads to the next stop), lbl (section label).
const STOPS = [
  { id: "day", eyebrow: "Tour day", title: "Before the tour", custom: "day", cues: [] },

  {
    id: "welcome",
    eyebrow: "Start",
    title: "Welcome at the station",
    min: 5,
    by: "0:05",
    where: "Just outside the station, out of the taxi line. Station behind you, group facing you.",
    blocks: [
      S([
        "Hi everyone, welcome to Kinosaki Onsen! My name is {myname}, and I'll be your guide today. {aboutme}",
      ]),
      STORY("One line on the first time you came to Kinosaki, or your favorite bath.", "firstvisit,favbath"),
      S([
        "Today we'll take a walk of a little over an hour, so we'll finish around {finish}. We'll follow the willow-lined canal through the center of town, visit the outside of several famous bath houses, hear a couple of old legends, try a taste of the hot spring water, and finish near the ropeway, where you can see eggs cooking in the hot spring.",
        "A few quick things before we start. The streets are narrow and some places have no sidewalk, so please stay to the side and watch for cars and bikes. There's a restroom here at the station. And if you have a question at any point, just ask!",
      ]),
      ASK("Has anyone here been to a Japanese hot spring before?"),
      ASK(
        "And before we start: what are you most interested in today? Food, history, nature, or shopping? I'll add extra stories along the way."
      ),
      INTERESTS(),
      GNOTES(),
      TELL([
        "Speak slower than feels natural. The voice here reads at 0.9x on purpose.",
        "A ‖ mark means pause for a beat. Words in bold get the weight.",
        "Watch the pace bar under the header once the clock is running. If you're running over, drop options marked Skip if short.",
      ]),
      NOTE(
        [
          "Hand out the walking map.",
          "Count the group and learn a name or two.",
          "Say the finish time out loud: about {finish}.",
        ],
        "Guide notes"
      ),
      CHAT([
        "Where are you visiting from?",
        "How long are you in Japan, and where do you go after Kinosaki?",
        "Which ryokan are you staying at? (Write it in Guest notes.)",
      ]),
      WALK("Let's start right here at the station."),
    ],
    cues: [
      "Name, Bay Area, 5 years in Toyooka",
      "A little over an hour: canal, bath houses, legends, taste the water, ropeway",
      "Safety: narrow streets, stay to the side",
      "Restroom at the station",
      "Ask: been to an onsen before?",
    ],
  },

  {
    id: "s1",
    eyebrow: "Stop 1",
    title: "Station",
    min: 5,
    by: "0:10",
    chips: ["bath:sato"],
    where: "<b>1a</b> station square and geta display, then <b>1b</b> Satono-yu, right next to the station.",
    blocks: [
      LBL("1a · Station square"),
      S([
        "Kinosaki Onsen has been a hot spring town for about 1,300 years. Around 3,500 people live here, but visitors come from all over Japan and the world.",
        "The heart of Kinosaki is its seven public bath houses, called sotoyu. People say the whole town is one big ryokan: the station is the entrance, the streets are the hallways, and the bath houses are the baths. And something that surprises a lot of visitors: all seven are tattoo-friendly.",
        "There are also five foot baths in town that are free for anyone. No towel or ticket needed, just roll up your pants.",
      ]),
      LBL("1a · Point to the geta"),
      S([
        "These wooden sandals are called geta. Each pair here was presented by one of the ryokans in town, to welcome guests to Kinosaki. Every ryokan has its own geta and yukata, so tonight you can tell which inn people are staying at.",
      ]),
      LBL("1b · Satono-yu"),
      S([
        "This building is Satono-yu, the bath house closest to the station. Right now it's closed for renovation, but the other baths are waiting for us up the street.",
      ]),
      ASK("Is anyone staying at a ryokan tonight? Which one? See if you can find its geta here!"),
      NOTE(
        [
          "If the station foot bath is closed with the renovation, save the invitation for the foot bath near Ichino-yu.",
        ],
        "Guide note"
      ),
      CHAT([
        "Have you been to any other onsen towns, like Arima or Beppu?",
        "What's the best thing you've eaten in Japan so far?",
        "Local tip: Tajima weather changes fast. Did you bring an umbrella?",
      ]),
      WALK("Let's head up Station Street. I hope you're hungry, because this street is all about food."),
    ],
    cues: [
      "1,300 years · 3,500 people",
      "7 bath houses (sotoyu), all tattoo-friendly",
      "Whole town = one big ryokan",
      "Satono-yu: closed for renovation",
      "5 free foot baths",
      "Geta: each pair presented by a ryokan in town, to welcome guests",
      "Ask: staying at a ryokan?",
    ],
  },

  {
    id: "s2",
    eyebrow: "Stop 2",
    title: "Station Street",
    min: 7,
    by: "0:17",
    chips: ["crab"],
    where:
      "Walk north up Station Street: <b>2a</b> Okesho (big crab sign), <b>2b</b> Mikuni Dining (upstairs) and Gyusho Ueda (butcher) a few steps up, then <b>2c</b> the Tajima Beef Delicatessen, closer to Jizo-yu.",
    blocks: [
      S([
        "You'll notice a lot of seafood restaurants on this street. That's because we're very close to the Sea of Japan, so the fish here is about as fresh as it gets.",
      ]),
      LBL("2a · Okesho"),
      S([
        "Kinosaki is famous for two local delicacies. The first one is right here: Matsuba crab. It's a type of snow crab, and it can only be caught from November to March. {crab} In winter, Japanese people travel here just to eat it, and the best ones can be very expensive.",
      ]),
      LBL("2b · Mikuni Dining and Gyusho Ueda"),
      S([
        "The second delicacy is Tajima beef. You've probably heard of Kobe beef. Well, ‖ here's something most people don't know. ‖ Kobe beef actually comes from Tajima cattle, ‖ and they're raised right here in this region. It's known for its flavor and tenderness.",
        "Upstairs here is Mikuni Dining, a Tajima beef restaurant. {shop:mik}",
        "If you want to try Tajima beef without paying for a full dinner, Gyusho Ueda, the butcher shop right here, sells Tajima beef croquettes and skewers to go. {shop:ueda}",
      ]),
      LBL("2c · Tajima Beef Delicatessen"),
      S([
        "This little shop is the Tajima Beef Delicatessen. They make Tajima beef buns, which are a great snack while you walk. {shop:deli}",
      ]),
      NOTE(
        [
          "Shop times on this page are worked out for when you reach each stop. Check the doors as you pass.",
          "Gyusho Ueda isn't in your slides. It's a suggestion for tasting Tajima beef when the beef bun stand is closed.",
        ],
        "Guide notes"
      ),
      ASK("Has anyone tried Kobe beef? Are you more of a crab person or a beef person?"),
      STORY(
        "Your favorite place for crab or Tajima beef, or the priciest crab you've seen in a shop window.",
        "beef,crab"
      ),
      DEEP(
        "Tajima beef: the full story",
        [
          "Kobe beef isn't a breed. ‖ It's a brand. To be called Kobe beef, the animal has to be a Tajima cow, born in Hyogo from a pure Tajima bloodline, and the meat has to pass strict grades for marbling and quality.",
          "About 7,000 Tajima cattle go to market each year, and only about 5,500 pass. ‖ That's less than *0.2 percent* of the beef eaten in Japan.",
          "Tajima cattle were first work animals. Farmers here used them to plow the rice fields, and families kept the bloodlines pure since the Edo period, about 300 years. ‖ That's why Kobe beef, Matsusaka beef, and Omi beef, three of Japan's most famous brands, all come from Tajima cattle.",
          "There's a famous bull named Tajiri, born in 1939 in Kami town, about an hour from here. He fathered over 1,400 calves, ‖ and it's said that almost all Japanese Black cattle today are related to him.",
          "What makes it special is the fat. It's very fine, and it melts at a low temperature, close to body temperature. ‖ So it really does melt in your mouth.",
        ],
        [
          ["Kobe Beef Council FAQ", "https://www.kobe-niku.jp/en/contents/faq/"],
          ["Food in Japan: Tajima beef", "https://foodinjapan.org/kansai/hyougo/tajima-beef-wagyu/"],
        ],
        ["Food"]
      ),
      TELL([
        'The Kobe beef reveal is a surprise for most guests. Pause after "Well," and watch their faces.',
      ]),
      NOTE(["Keep the group to one side. The street is narrow and deliveries come through."], "Guide note"),
      CHAT([
        "Are you a seafood person? Have you tried snow crab before?",
        "Have you tried a Japanese convenience store yet? (FamilyMart is just up the street.)",
      ]),
      WALK("Up ahead is a bath house that looks like a giant lantern. Let's go see it."),
    ],
    cues: [
      "Near the Sea of Japan: fresh fish",
      "2a Okesho: Matsuba crab, Nov 6 to March · {crabcue}",
      "2b Tajima beef: Kobe beef comes from Tajima cattle · flavor and tenderness",
      "2b Mikuni Dining: {shopcue:mik}",
      "2b Gyusho Ueda: croquettes and skewers · {shopcue:ueda}",
      "2c Delicatessen beef buns · {shopcue:deli}",
      "Ask: crab or beef person?",
    ],
  },

  {
    id: "s3",
    eyebrow: "Stop 3",
    title: "Jizo-yu",
    min: 6,
    by: "0:23",
    chips: ["bath:jizo"],
    where: "Across from the entrance, so the group sees the whole building and the small shrine.",
    blocks: [
      S([
        "This is Jizo-yu, our first bath house. Take a look at the shape. ‖ The building was designed to look like a Japanese lantern, welcoming travelers into town. And the stone lantern standing right in front of the entrance is the symbol of this bath house. Now look at the windows: they're hexagons, shaped like the basalt rock at Genbudo, near here. I'll tell you more about that rock in a few minutes.",
        "Do you see the little shrine by the entrance? That's for Jizo, a deity who protects travelers and children. ‖ The story goes that long ago, a Jizo statue came up out of the hot spring source right here. ‖ That's how the bath got its name: Jizo-yu, Jizo's bath. You'll see small Jizo statues all over Japan, often with little red bibs. Because of Jizo, the water here is said to protect children and families. It's the most family-friendly bath in town, with a bath designed for kids.",
        "Here's something visitors don't expect. Some people who live in Kinosaki still don't have bathtubs at home. They come to the bath houses every day, so Jizo-yu is popular with locals. Come in the evening and you might be sharing the bath with your neighbors.",
        "{bath:jizo}",
      ]),
      OPT(
        "Option: the 1920s water rule",
        [
          "Back in the 1920s, the town passed a rule to protect its hot spring water. It limited how much water each ryokan could use and how big their private baths could be. That's one reason people still go out to the public baths, and why the town is so lively at night.",
        ],
        ["History"]
      ),
      OPT(
        "Option: the August lantern festival",
        [
          "Speaking of lanterns: if you ever come back in August, during Obon, Kinosaki holds a lantern festival on the canal. People write their wishes and messages on paper lanterns, and they float them down the Otani River at night. ‖ It's called toro nagashi, and the lanterns guide the spirits of the dead to a peaceful afterlife. Guests in yukata watch from the bridges, and the night ends with fireworks.",
        ],
        ["Culture", "Photos"]
      ),
      OPT(
        "If guests are new to onsen (30 seconds)",
        [
          "Quick tips if you're new to onsen: wash your body before you get in, keep your towel out of the water, and no swimsuits.",
        ],
        ["Culture"]
      ),
      ASK("Do any of you have a favorite bath back home, or is this your first time?"),
      CHAT([
        "Do you have a bathing culture back home, like saunas or hot springs?",
        "Have you seen a Jizo statue anywhere else in Japan?",
      ]),
      WALK("Now we're going to turn onto the main street, which is the most famous view in Kinosaki."),
    ],
    cues: [
      "Lantern-shaped building, welcoming travelers · stone lantern out front = the bath's symbol · hexagon windows = Genbudo basalt",
      "Jizo protects travelers and children (shrine at entrance) · statue came up from the spring source = the name · water protects families · kids' bath",
      "Option: August lantern festival (toro nagashi) on the Otani River",
      "Locals without bathtubs bathe here daily",
      "Option: 1920s water rule",
      "Jizo-yu: {bathcue:jizo}",
    ],
  },

  {
    id: "s4",
    eyebrow: "Stop 4",
    title: "Main Street and Yanagi-yu",
    min: 12,
    by: "0:35",
    chips: ["bath:yana"],
    where:
      "Longest stretch. Walk west along the canal: <b>4a</b> Creezan (bag shop and cafe), <b>4b</b> the bridge photo spot, <b>4c</b> Yanagi-yu right beside it. Use one or two of the options, depending on time.",
    blocks: [
      LBL("While walking along the canal"),
      S([
        "Now, this part of the story is really important. ‖ In 1925, a big earthquake destroyed ‖ almost *all* of Kinosaki. Afterward, everyone in town worked together to rebuild it and bring back its traditional charm. That's why the town looks the way it does today. Notice the buildings on the main road are only up to three stories tall. That rule protects the landscape.",
        "Most businesses here are family-owned, mostly small ryokans and shops. There are about 74 ryokans in town.",
      ]),
      TELL([
        "Slow down here. Lower your voice a little for the earthquake and pause at each ‖.",
        "Show the earthquake photos on the back of the pamphlet.",
      ]),
      DEEP(
        "The 1925 earthquake and how the town rebuilt",
        [
          "On May 23, 1925, late in the morning, a magnitude 6.8 earthquake hit northern Hyogo. ‖ People were cooking lunch, and fires spread through the wooden town.",
          "Almost every building in Kinosaki burned. ‖ 272 people perished, about 8 percent of the town. Not a single building was left standing.",
          "The town had a choice: rebuild as a modern concrete town, or bring back the old wooden hot spring town. ‖ They chose the old town. Only the public buildings, like Ichino-yu, the town hall, and the police station, were rebuilt in concrete, so they could stop the next fire from spreading.",
          "Landowners even gave up part of their own land so the streets could be widened. ‖ That's the spirit behind the town motto, coexistence and co-prosperity.",
          "Last year, 2025, Kinosaki marked *100 years* since the earthquake.",
        ],
        [
          [
            "Visit Kinosaki: the past 100 years",
            "https://visitkinosaki.com/trip-ideas/past-100-years-and-coming-100-years-in-kinosaki/",
          ],
          ["Wikipedia: Kinosaki", "https://en.wikipedia.org/wiki/Kinosaki,_Hy%C5%8Dgo"],
        ],
        ["History"]
      ),
      LBL("4b · Photo stop: bridge next to Yanagi-yu"),
      S([
        "This is one of the best photo spots in town: the willows, the stone bridge, and the canal. Take your time.",
      ]),
      NOTE(
        [
          "Offer to take group photos.",
          "Keep the group on the street side. The canal edge has no railing in places.",
        ],
        "Guide notes"
      ),
      LBL("4c · Yanagi-yu"),
      S([
        "This is Yanagi-yu, named after these willow trees. Yanagi means willow. It's the smallest bath house in town, and people say it's the hottest. Actually, every bath house is kept at 41 degrees Celsius, about 106 Fahrenheit. But Yanagi-yu feels hotter because of its high ceiling and cypress wood. It's said to be good for fertility and childbirth.",
        "{bath:yana}",
      ]),
      LBL("4d · Hidden foot bath behind Yanagi-yu"),
      S([
        "Here's a little secret. If you take the lane on the left side of Yanagi-yu, you'll find a tiny foot bath at its back entrance. It only fits two or three people. {shop:fbyana}",
      ]),
      OPT(
        "4a · Option A: Toyooka bags (at Creezan)",
        [
          "This shop is Creezan. It sells bags made in Toyooka, and it's also a cafe. Toyooka makes about 80 percent of all the handbags made in Japan. 1,200 years ago, bags here were woven from willow. Since the 20th century, most are made from leather. Fun detail: the willow used for bags is a different kind from these trees on the street.",
        ],
        ["Shopping"]
      ),
      OPT(
        "Option B: basalt and Genbudo",
        [
          "Remember the hexagon windows at Jizo-yu? Look at the stones along the river. That's basalt, from a volcano that erupted 1.6 million years ago. When the town was rebuilt, they used these rocks, and now they're one of the town's symbols. Genbudo Cave is about 20 minutes away by bike, and the rock columns there are amazing.",
        ],
        ["Nature", "History"]
      ),
      DEEP(
        "Genbudo and the basalt",
        [
          "About 1.6 million years ago, a volcano erupted near here. As the lava slowly cooled, it cracked into long columns, ‖ most of them six-sided, like a honeycomb. ‖ That's the same hexagon you saw in the windows of Jizo-yu.",
          "In the Edo period, a scholar named Shibano Ritsuzan named the cave Genbudo, after Genbu, the Black Tortoise, one of the four guardian animals of Chinese mythology, because the rocks looked like a tortoise shell. ‖ The other caves in the park are named after the other guardians: the Azure Dragon, the White Tiger, and the Phoenix.",
          "Now here's the surprising part. ‖ In the 1920s, a Japanese scientist named Motonori Matuyama studied the rocks at Genbudo and found their magnetism pointed the *opposite* way. ‖ The Earth's magnetic field had flipped. Today a whole period of Earth's history, from about 2.6 million to 780,000 years ago, is named after him.",
          "People here used the basalt for house foundations, and even as weights for making pickles. Genbudo is a National Natural Monument and part of the San'in Kaigan UNESCO Global Geopark.",
        ],
        [
          ["San'in Kaigan Geopark: Genbudo", "https://sanin-geo.jp/english/gallery/genbudo-park/"],
          ["Visit Kinosaki: Genbudo Park", "https://visitkinosaki.com/things-to-do/genbudo-park/"],
          ["Wikipedia: Motonori Matuyama", "https://en.wikipedia.org/wiki/Motonori_Matuyama"],
        ],
        ["Nature", "History"]
      ),
      NOTE(
        [
          "Genbudo Park: 500 yen, 9 am to 5 pm. About 20 minutes by bike, or 5 minutes by taxi or bus.",
          "Show the Genbudo photo inside the pamphlet, next to the map.",
        ],
        "For guests who want to go"
      ),
      OPT(
        "Option C: yukata",
        [
          "Wearing a yukata is the traditional way to go onsen hopping here. Your ryokan will lend you one, and in a few minutes I'll show you a shop that rents really colorful ones. Wrap the left side over the right. Women tie the sash at the waist, men at the hips. With the wooden geta, you'll hear the clip-clop sound all over town at night.",
        ],
        ["Culture", "Photos", "Shopping"]
      ),
      STORY("Your own yukata story, or how you got to know the area.", "yukata"),
      CHAT([
        "Have you ever worn a yukata?",
        "Want a photo here? I'm happy to take one.",
        "Fun fact for a lull: the willows were planted along the canal as part of the rebuilding.",
      ]),
      WALK("Next is the bath house that a famous doctor once called the best in Japan."),
    ],
    cues: [
      "1925 earthquake, rebuilt together · max 3 stories to protect the landscape",
      "Family-owned · about 74 ryokans",
      "4a Creezan: Toyooka bags + cafe (option: 80% of Japan's handbags)",
      "4b Photo: bridge by Yanagi-yu (no railing!)",
      "4d Hidden foot bath: lane on the left of Yanagi-yu · {shopcue:fbyana}",
      "4c Yanagi-yu: willow, smallest, feels hottest (all baths 41°C, cypress) · fertility · {bathcue:yana}",
      "Option B: basalt from a volcano 1.6M years ago · Genbudo 20 min by bike",
      "Option C: yukata, left over right · sash at waist (women) or hips (men)",
    ],
  },

  {
    id: "s5",
    eyebrow: "Stop 5",
    title: "Ichino-yu",
    min: 8,
    by: "0:43",
    chips: ["bath:ichi"],
    where: "In front of the building, then over to the drinking fountain and the foot bath.",
    blocks: [
      S([
        "This is Ichino-yu. Does the building remind you of anything? It was designed to look like a kabuki theater.",
        "In 1734, a famous doctor named Kagawa Shutoku visited and said this was the best hot spring bath house in all of Japan, because of its healing effects. Ichi means number one, so the name stuck.",
        "Inside there's an open-air cave bath, which is very unusual. Ichino-yu is said to bring success in your studies and safety while driving, so if you have a test coming up or a long drive home, this is your bath. {bath:ichi}",
      ]),
      LBL("5 · At the fountain"),
      S([
        "All seven bath houses use the same hot spring water. The main minerals are sodium, calcium, and chloride. It's said to help with muscle pain, nerve pain, poor digestion, and fatigue, so it's perfect after a day of walking.",
        "You can taste the water here if you like. Fair warning: ‖ it's salty!",
      ]),
      ASK("Anyone brave enough to try it? What does it taste like to you? (Give this moment time.)"),
      LBL("5b · Ichino-yu foot bath"),
      S([
        "This is one of the free foot baths I mentioned. {shop:fbichi} If you want a break later, it's a great place to sit.",
      ]),
      OPT(
        "Option: Ichino-yu and the earthquake",
        [
          "After the 1925 earthquake, Ichino-yu was one of the few buildings rebuilt in concrete, so it could act as a firebreak and protect the town from the next fire.",
        ],
        ["History"]
      ),
      STORY("Mention your own exam, like the JLPT, and joke that you should have come here first."),
      CHAT(["Are you buying souvenirs for anyone back home?", "Did the water taste like you expected?"]),
      WALK("Now let's head to Yunosato Street, the best area for shopping."),
    ],
    cues: [
      "Looks like a kabuki theater",
      "1734: Dr. Kagawa Shutoku, best in Japan · Ichi = number one",
      "Open-air cave bath",
      "Studies + safe driving",
      "Same water in all 7: sodium, calcium, chloride",
      "Muscle pain, nerve pain, digestion, fatigue",
      "Fountain: taste it, salty!",
      "5b Foot bath (free, 7 am to 11 pm, restroom next to it)",
    ],
  },

  {
    id: "s6",
    eyebrow: "Stop 6",
    title: "Yunosato Street shops",
    min: 4,
    by: "0:47",
    where: "<b>6a</b> Minatoya, right next to Ichino-yu, then walk west to <b>6b</b> Furuya.",
    blocks: [
      LBL("6a · Minatoya"),
      S([
        "This is the best street for souvenirs. This shop is Minatoya, a long-running sweets shop. They sell local Japanese sweets, and some are limited to the season.",
      ]),
      LBL("6b · Furuya"),
      S([
        "And this is Furuya. It has original and really cute Kinosaki goods, so it's a good place to pick up gifts.",
      ]),
      STORY("Add one shop you personally recommend.", "shops,sweets"),
      S([
        "One tip: most shops close around 5 pm, so people can go back to their ryokan for dinner. Then they open again around 7 and stay open until about 9. So after dinner, put on your yukata and come back out. There are retro arcades with old-style games, and it's a lot of fun to play them in a yukata.",
      ]),
      NOTE(
        ["Minatoya: {shopcue:mina}. Furuya: {shopcue:furu}. If guests want to shop, give them a set time."],
        "Guide note"
      ),
      CHAT([
        "Do you have a favorite Japanese snack or sweet?",
        "Are you going out again after dinner tonight?",
      ]),
      WALK("Just ahead is the most popular bath house in town."),
    ],
    cues: [
      "6a Minatoya (next to Ichino-yu): local sweets, some seasonal",
      "6b Furuya: cute Kinosaki goods, gifts",
      "Shops close ~5 pm, reopen ~7 to 9 pm",
      "Retro arcades in yukata",
    ],
  },

  {
    id: "s7",
    eyebrow: "Stop 7",
    title: "Goshono-yu and IROHA",
    min: 4,
    by: "0:51",
    chips: ["bath:gosho", "shop:iroha"],
    where:
      "<b>7a</b> in front of Goshono-yu, then <b>7b</b> IROHA yukata rental, the building just to the left of Goshono-yu as you face it.",
    blocks: [
      LBL("7a · Goshono-yu"),
      S([
        "This is Goshono-yu, the most popular bath house in town. It was modeled after the Kyoto Imperial Palace. It's the only bath here that's 100 percent outdoors, and it has a beautiful waterfall. It's said to bring luck in love and protection against fires.",
        "{bath:gosho}",
      ]),
      LBL("7b · IROHA"),
      S([
        "Remember the yukata I mentioned? The building just to the left of Goshono-yu is IROHA, a shop that rents colorful yukata in lots of patterns, and the staff will help you put it on. If you want something bright for photos, this is the place.",
        "{shop:iroha}",
      ]),
      ASK("So far we've seen baths for families, fertility, studying, and love. Which one would you choose?"),
      NOTE(
        [
          'Expect: "Which baths can I use today?" Answer: {bathsnow}',
          "IROHA's hours are 10:30 am to 10 pm, closed Thursdays.",
        ],
        "Guide notes"
      ),
      CHAT([
        "Would you try a colorful yukata, or keep the one from your ryokan?",
        "Have you been to Kyoto? This bath was modeled on the Imperial Palace there.",
      ]),
      WALK("Next, I'll show you a craft that only four people in Japan still know how to make."),
    ],
    cues: [
      "7a Goshono-yu: most popular · Kyoto Imperial Palace · 100% outdoor, waterfall · love + fire protection · {bathcue:gosho}",
      "7b IROHA, building left of Goshono-yu: colorful yukata rental, staff dress you",
      "IROHA: {shopcue:iroha}",
      "Ask: which bath would you choose?",
    ],
  },

  {
    id: "s8",
    eyebrow: "Stop 8",
    title: "Kiyamachi-koji: straw craft",
    min: 6,
    by: "0:57",
    where:
      "Outside Kamiya Mingei, where guests can see the straw craft in the window. Check ahead whether you can bring the group in.",
    blocks: [
      S([
        "This is Kamiya Mingei, and this is straw craft, or mugiwara zaiku. It started here in Kinosaki around 1720. Artisans take wheat straw, dye it, flatten it, and cut it into tiny pieces. Then they glue the pieces onto boxes, rings, bells, and other objects to make these delicate patterns. Look at how the straw shines. That's the natural gloss of the straw reflecting the light.",
        "Now this is the amazing part. ‖ Today there are only *four* artisans in all of Japan who can make this craft, ‖ and all four live in Kinosaki. Mr. Kamiya, who runs this shop, is the third generation of his family to do it. Kinosaki is the only place in Japan still keeping this tradition alive.",
      ]),
      OPT(
        "Option: 共存共栄 (with the old photos)",
        [
          "After the 1925 earthquake, the town chose a motto: 共存共栄, coexistence and co-prosperity. Instead of competing with each other, local businesses agreed to support one another to bring the hot spring town back to life. You can still feel that here. Your ryokan sends you out to the public baths, and the shops and baths all benefit together.",
        ],
        ["History", "Culture"]
      ),
      TELL(['Hold up four fingers on "only four". Let the number land before you go on.']),
      ASK(
        "How long do you think it takes to make one small box? (Let them guess. Only answer if the shop staff can tell you.)"
      ),
      NOTE(['If guests shop, set a time: "Let\'s meet back out here in five minutes."'], "Guide note"),
      CHAT([
        "Is there a craft your hometown is known for?",
        "What's the most beautiful place you've seen in Japan so far?",
      ]),
      WALK("Now we're going to the place where Kinosaki's very first hot spring came out of the ground."),
    ],
    cues: [
      "Kamiya Mingei: straw craft since ~1720 · dyed wheat straw on boxes, rings, bells",
      "Only 4 artisans, all in Kinosaki · Mr. Kamiya is 3rd generation",
      "Option: 共存共栄 coexistence and co-prosperity",
    ],
  },

  {
    id: "s9",
    eyebrow: "Stop 9",
    title: "Mandara-yu",
    min: 7,
    by: "1:04",
    chips: ["bath:manda"],
    where:
      "In front of Mandara-yu. Best storytelling stop: slow down, gather the group close, lower your voice a little.",
    blocks: [
      TELL([
        "Gather the group close. Say it's the most important legend in town, then slow right down. Pause at each ‖ and look around the group before the wish line.",
      ]),
      S([
        "This is the most important legend in Kinosaki. ‖ About 1,300 years ago, a Buddhist monk named Dochi Shonin came to Kinosaki. One day, he received an oracle from a god. The god told him to pray for 1,000 days to bring happiness to the people of Kinosaki. So he prayed, day after day, for almost three years. And when he finished, ‖ hot spring water burst out of the ground, right where Mandara-yu stands today. This was the very first hot spring in Kinosaki.",
        "Because of that, people say the water here can grant your dearest wish. But there's a catch. ‖ Only *one* wish, ‖ the most important wish of your whole life. So choose carefully!",
        "{bath:manda}",
      ]),
      ASK("If you only had one wish for your whole life, what would it be?"),
      OPT(
        "Option: Onsenji and the wooden ladle",
        [
          "In the old days, you couldn't just walk into the baths. First you had to climb up to Onsenji temple, on the mountain behind us, to pray and thank Dochi Shonin. There you'd receive a wooden ladle and learn the bathing etiquette. Only then could you enter the hot springs. For over 1,000 years, people came here to heal wounds and sickness. Using hot springs just to relax is actually quite recent.",
        ],
        ["History", "Culture"]
      ),
      DEEP(
        "Shiga Naoya and At Kinosaki",
        [
          "In 1913, one of Japan's most famous writers, Shiga Naoya, came to Kinosaki to recover after he was hit by a train in Tokyo. ‖ He stayed about three weeks at a ryokan called Mikiya, which is still open today.",
          "Four years later he published a short story called At Kinosaki. It's about the small creatures he watched around town, a bee, a rat, and a newt, ‖ and about how close life and death are.",
          "The story is still read widely in Japan, and it's a big reason Kinosaki became known as a town of writers. KINOBUN, the literature museum near Ichino-yu, tells that story.",
        ],
        [
          ["Wikipedia: Shiga Naoya", "https://en.wikipedia.org/wiki/Naoya_Shiga"],
          ["Wikipedia: Kinosaki", "https://en.wikipedia.org/wiki/Kinosaki,_Hy%C5%8Dgo"],
        ],
        ["History", "Culture"]
      ),
      NOTE(
        ["You arrive here around {at}. Mandara-yu's hours are 3 pm to 11 pm, closed Wednesdays."],
        "Guide note"
      ),
      CHAT([
        "Did anyone make their wish? (Don't tell me what it is!)",
        "Are there birds or animals your hometown is known for?",
      ]),
      WALK(
        "Our last stop is near the ropeway, where you can see the hottest water in town and maybe have a snack."
      ),
    ],
    cues: [
      "Dochi Shonin, 1,300 years ago: oracle, prayed 1,000 days, first spring burst out here",
      "Grants your ONE dearest wish in life",
      "Ask: what would your one wish be?",
      "Mandara-yu: {bathcue:manda}",
      "Option: Onsenji, wooden ladle, bathing etiquette, medicinal use",
    ],
  },

  {
    id: "s10",
    eyebrow: "Stop 10",
    title: "Ropeway area and Kono-yu",
    min: 10,
    by: "1:14",
    chips: ["bath:kono", "ropeway"],
    where: "Three short stops close together: the onsen egg basin, the hot spring source, then Kono-yu.",
    blocks: [
      LBL("10a · Motoyu: onsen egg basin"),
      S([
        "This is where you can make onsen tamago, hot spring eggs. You put the eggs in a net and lower them into the hot water. Leave them 11 minutes and you get soft-boiled eggs. {shop:egg}",
      ]),
      NOTE(
        [
          "Egg shop hours (Google Maps): 2 pm to 10 pm, Sundays from 10 am, closed Thursdays. Check when you arrive.",
        ],
        "Check on the day"
      ),
      LBL("10a · Hot spring source"),
      S([
        "This is the hot spring source. The water comes out at about 81 degrees Celsius, that's 180 Fahrenheit. You can touch it, but only for one second. It's really hot!",
      ]),
      NOTE(["Stand next to the source while people touch it. Kids stay with an adult."], "Safety"),
      LBL("10a · Motoyu foot bath"),
      S(["And right next to Motoyu is another foot bath. {shop:fbmoto}"]),
      LBL("10b · Kono-yu"),
      S([
        "Our last bath house is Kono-yu. Kou means stork. The legend says this hot spring was discovered when people saw an oriental white stork healing its wounds in the water. Kono-yu is said to bring a happy marriage and a long life. {bath:kono}",
      ]),
      LBL("The stork story"),
      S([
        "The oriental white stork is an endangered bird, and it's the symbol of Toyooka. By 1971, ‖ wild storks had *disappeared* from Japan. But the people here didn't give up. They changed how they farm, using eco-friendly methods so the rice fields could support storks again. They bred storks in captivity and released them back into the wild. And today? ‖ There are about 300 storks flying in Japan.",
      ]),
      STORY(
        "I live in Toyooka, and ... where you've seen storks, or what it's like to see one fly over the rice fields. Your strongest personal moment.",
        "storks"
      ),
      S(["If you'd like to see them, you can ride a bike to the Toshima wetland, or visit Toyooka city."]),
      NOTE(["If the company runs the stork cycling tour, mention it here."], "Guide note"),
      LBL("10c · About the ropeway"),
      S([
        "The ropeway goes up Mt. Daishi, and the view from the top is beautiful{viewseason}. Halfway up, you can stop at Onsenji, the temple from the Dochi Shonin story. {ropeway}",
      ]),
      ASK("Before I tell you, can anyone guess what the name Kinosaki means?"),
      TELL(["Wait for guesses. Then tell the tree story slowly and land the name last."]),
      OPT(
        "Option: where the name Kinosaki comes from",
        [
          "Onsenji has a very special statue: an Eleven-Headed Kannon, a Buddhist figure of compassion. The legend says it was carved about 1,300 years ago from the tip of a sacred tree. The trunk of that same tree was used for the famous statue at Hasedera temple in Nara, and the middle part went to Hasedera in Kamakura. The tip came here.",
          'In Japanese, "tip of the tree" is ki no saki. ‖ So the name of the town comes from this statue. ‖ *Kinosaki.*',
          "Today the statue is a National Important Cultural Property, and it's kept inside an altar case at the temple. Onsenji also has an Eleven-Faced, Thousand-Armed Kannon statue that's said to have been made by Kukai, the monk who founded Shingon Buddhism about 1,200 years ago.",
        ],
        ["History", "Culture"]
      ),
      NOTE(
        [
          "Tell the name story even when you're short on time. It takes about 45 seconds and guests remember it.",
          "If guests ask about the top of the ropeway, you can mention kawarake-nage (throwing small clay discs for luck) and wooden prayer plaques (ema). Check on the day where these are offered before you promise them.",
        ],
        "Guide notes"
      ),
      CHAT([
        "What are you planning for dinner tonight?",
        "Would you go up the ropeway, or straight to a bath?",
      ]),
      WALK("Let's step over here for a moment, and I'll give you a few tips for tonight."),
    ],
    cues: [
      "Onsen egg: 11 min = soft-boiled · egg shop {shopcue:egg}",
      "Source: 81°C / 180°F, touch 1 second",
      "10a Motoyu foot bath: free, open 24 hours",
      "Kono-yu (kou = stork): stork healed its wounds here · happy marriage + long life",
      "Storks gone by 1971 → eco farming, breeding, release → ~300 today",
      "YOUR stork story",
      "See storks: Toshima wetland or Toyooka city",
      "Ropeway up Mt. Daishi · Onsenji halfway · {ropecue}",
      "Ask: what does Kinosaki mean?",
      "Ki no saki = tip of the tree (Onsenji Kannon; trunk → Nara, middle → Kamakura)",
    ],
  },

  {
    id: "wrap",
    eyebrow: "Finish",
    title: "Wrap-up",
    min: 3,
    by: "1:17",
    where:
      'A quiet spot near the ropeway entrance or the foot bath, out of the walking path. Live bath status to show guests: <a class="livelink" data-base="https://visitkinosaki.com/about-kinosaki/the-7-mystic-onsen/" data-hash="#congestion" href="https://visitkinosaki.com/about-kinosaki/the-7-mystic-onsen/#congestion" target="_blank" rel="noopener">Visit Kinosaki (English)</a> or <a class="livelink" data-base="https://kinosaki-spa.gr.jp/about/spa/" data-hash="" href="https://kinosaki-spa.gr.jp/about/spa/" target="_blank" rel="noopener">Tourism Association (Japanese)</a>.',
    blocks: [
      S([
        "That's the end of our tour! Before you go, here are a few tips for tonight.",
        "{openwrap} {konoNew}",
        "If you're staying at a ryokan, ask at check-in for your yumepa. That's a pass to all the public bath houses, and you can use it as many times as you like. It usually works from 2 pm until 1 pm the next day. If you're on a day trip, you can buy a day pass at any bath house for 1,500 yen, and it's good for that day.",
        "Before you head out tonight, check the Bath House Crowd Status on the Visit Kinosaki website. It shows the current status of each bath house and which ones are open tomorrow. Just search for Visit Kinosaki crowd status, or I can show you on my phone right now.",
        "One more thing: there are no designated smoking areas in town, so if you smoke, please use a portable ashtray and be considerate of others.",
        "{crabwrap}",
      ]),
      STORY(
        "One restaurant, one cafe, and your favorite bath. Personal picks are what guests remember most.",
        "recs,favbath"
      ),
      NOTE(
        [
          "Hand out the pamphlet: route map, baths, recommended places, useful Japanese, and the Genbudo and earthquake photos.",
          "Check the pace bar: finish on time and say so.",
        ],
        "Pamphlet"
      ),
      S([
        "Thank you so much for joining me today. I hope you enjoy your evening in Kinosaki. Have a great soak!",
      ]),
      NOTE(
        [
          "Ask for any last questions.",
          "Point the way to the ropeway, the onsen eggs, or back to the station.",
          "Finish on time and say so.",
        ],
        "Guide notes"
      ),
    ],
    cues: [
      "{openwrapcue} · last entry 10:30",
      "Yumepa from your ryokan (2 pm to 1 pm) · day pass ¥1,500 at any bath",
      "Crowd status: Visit Kinosaki website (show on phone)",
      "No smoking areas: portable ashtray",
      "Crab: {crabcue}",
      "Your picks · last questions · thank you!",
    ],
  },

  {
    id: "qa",
    eyebrow: "Backup",
    title: "Guest questions and running late",
    custom: "qa",
    cues: [
      "Cut first: bags, Genbudo",
      "Then: 1920s water rule, Onsenji option, 共存共栄",
      "Shorten storks, keep your personal line",
      "Never cut: safety, Dochi Shonin, fountain tasting, open baths tonight",
    ],
  },
];
