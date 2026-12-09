/*
 * Suggestions: ready answers for questions guests often ask, shown in Look up.
 *
 * Each entry
 *   q      the question
 *   picks  a list of [place name, why you'd suggest it]. The name must match a name in lookup-places.js
 *          so the app can show its hours and map link.
 *
 * How to change it by hand
 *   - Edit the reasons, reorder picks, or copy an entry to add a new question.
 */

const SUGG = [
  {
    q: "Where should we eat dinner?",
    picks: [
      ["Okesho Kaichuen (main store)", "Crab and fresh seafood. Closes around 7, so go early."],
      ["Irori Dining Mikuni", "Tajima beef. Dinner from 5:30; book ahead if you can."],
      ["YOL", "Italian and Spanish, open until 11. Good if it's getting late."],
      ["Akimikan Kinosaki", "Casual izakaya and ramen, open late."],
      ["Sanpou Nishimuraya", "Special occasion: high-end Japanese course meals."],
    ],
  },
  {
    q: "Anything open late?",
    picks: [
      ["YOL", "Until 11 pm."],
      ["Akimikan Kinosaki", "Until 11:30 pm (closed Tue and Wed)."],
      ["GINA Pizza Sakaba", "Until 11 pm."],
      ["D-NECCA cafe bar", "Until midnight (closed Thu)."],
      ["Umineko (Miyamasa Ramen)", "Ramen until midnight, a short walk from town."],
      ["FamilyMart Kinosaki-Onsen Store", "24 hours."],
    ],
  },
  {
    q: "Vegetarian options?",
    picks: [
      ["GINA Pizza Sakaba", "Small Neapolitan pizzas, easy for vegetarians."],
      ["Gubigabu (Kinosaki Brewery)", "Margherita pizza and pasta, plus craft beer."],
      ["Okotsu Ramen Tanuki", "Has vegetarian ramen options."],
      ["Masuya", "Soba and udon with vegetarian options and an English menu."],
      ["OKU", "Will adjust dishes for diets and allergies."],
    ],
  },
  {
    q: "A quick, cheap bite",
    picks: [
      ["Gyusho Ueda", "Tajima beef croquettes and skewers to go."],
      ["Tajima Beef Delicatessen", "Tajima beef buns."],
      ["Furuya Product Store", "Grilled fish cakes out front."],
      ["Bakery Lupinus", "Tajima beef sandwiches and buns."],
      ["MiniFresh", "Small supermarket for snacks and drinks."],
    ],
  },
  {
    q: "Breakfast or good coffee",
    picks: [
      ["OKU", "Full breakfast, great lattes, English spoken."],
      ["PARADI", "Bakery cafe by a creek."],
      ["UTSUROI CAFE", "Breakfast sets and a small art gallery."],
      ["D-NECCA cafe bar", "Lattes, omurice, French toast."],
    ],
  },
  {
    q: "Souvenirs to take home",
    picks: [
      ["Kamiya Straw Craft", "Straw craft you can only find in Kinosaki."],
      ["Minatoya", "Local Japanese sweets."],
      ["Furuya Product Store", "Cute original Kinosaki goods."],
      ["Creezan", "Bags made in Toyooka."],
      ["Kinosaki Omiyage Hyakusen", "Classic souvenir shop on Station Street."],
    ],
  },
  {
    q: "It's raining. What can we do?",
    picks: [
      ["Kinosaki Marine World", "Indoor shows and exhibits. Bus from the station."],
      ["Kinosaki Strawcraft Museum", "Small museum with hands-on workshops."],
      ["Onsenji Treasure Museum", "Temple treasures, halfway up the ropeway."],
      ["Ichino-yu", "Cave bath: perfect on a cold, wet day."],
    ],
  },
  {
    q: "Things to do with kids",
    picks: [
      ["Kinosaki Marine World", "Dolphins, sea lions, and fishing."],
      ["Jizo-yu", "The most family-friendly bath, with a kids' bath."],
      ["Motoyu foot bath", "Make onsen eggs and soak your feet."],
      ["Kinosaki Onsen Ropeway", "Ride up the mountain for the view."],
      ["Soft Kobo Soft Serve Ice Cream", "Soft serve on Kiyamachi-koji."],
    ],
  },
  {
    q: "Day trips nearby",
    picks: [
      ["Genbudo Park", "Giant basalt columns, 20 minutes by bike."],
      ["Hachigoro Toshima Wetland", "Watch the storks, a short bike ride away."],
      ["Stork Park (Konotori no Sato)", "Storks up close, in Toyooka city."],
      ["Kinosaki Marine World", "Aquarium on the coast."],
      ["Izushi Castle Town", "Old castle town and soba, about an hour away."],
      ["Takeno Beach", "Sandy beach, one train stop away."],
    ],
  },
  {
    q: "Where can I get cash?",
    picks: [
      ["Kinosaki Post Office (ATM)", "ATM that takes most foreign cards. Closed weekends."],
      ["FamilyMart Kinosaki-Onsen Store", "Convenience store, 24 hours."],
      ["LAWSON Kinosaki-Yushima Store", "Convenience store, 24 hours."],
    ],
  },
  {
    q: "Rent a bike",
    picks: [
      ["Kinosaki Cycling (城崎サイクリング)", "Bike rental on Station Street."],
      ["Kinoshita Bicycle Shop (木下自転車店)", "Bike shop near Station Street."],
      ["KINOSAKI PETIT GUIDED TOUR with EV BIKEorTUKTUK", "Guided e-bike or tuk-tuk tours."],
    ],
  },
  {
    q: "I don't feel well",
    picks: [
      ["Asami Clinic (浅見医院)", "Local clinic used to helping visitors. Emergency: call 119."],
      ["Oda Pharmacy", "Pharmacy on the main street."],
    ],
  },
  {
    q: "Laundry, taxi, luggage",
    picks: [
      ["Shinonome coin laundry", "Washer-dryers, coins only."],
      ["Zentan Taxi", "Call for a taxi; taxis also wait at the station."],
      ["Kinosaki Onsen Ryokan Service Center", "Ryokan information desk by the station."],
      ["Kinosaki Onsen Tourism Association", "Tourist info by the station."],
    ],
  },
];
