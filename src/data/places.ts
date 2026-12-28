/** Places people talk about. Positions are tiles that a vehicle can reach. */
export interface Place { /** `to` is the form used with "go to", when it differs. */ id: string; hi: string; roman: string; name: string; to?: [string, string]; x: number; y: number; area: [number, number, number, number] }
export const PLACES: Place[] = [
  { id: "station", hi: "स्टेशन", roman: "station", name: "Railway station", x: 16, y: 17, area: [2, 3, 29, 21] },
  { id: "fair", hi: "मेला", roman: "mela", name: "The fair", to: ["मेले", "mele"], x: 47, y: 18, area: [32, 9, 33, 12] },
  { id: "tea", hi: "चाय बागान", roman: "chaay baagaan", name: "Tea gardens", x: 96, y: 17, area: [71, 8, 52, 13] },
  { id: "ground", hi: "मैदान", roman: "maidaan", name: "Cricket ground", x: 22, y: 36, area: [8, 26, 20, 19] },
  { id: "sweets", hi: "मिठाई की दुकान", roman: "mithaai ki dukaan", name: "Sweet shop", x: 24, y: 48, area: [8, 45, 20, 21] },
  { id: "home", hi: "नानी का घर", roman: "Naani ka ghar", name: "Nani's house", to: ["नानी के घर", "Naani ke ghar"], x: 44, y: 44, area: [36, 27, 13, 16] },
  { id: "bazaar", hi: "बाज़ार", roman: "baazaar", name: "Bazaar", x: 57, y: 47, area: [49, 39, 16, 12] },
  { id: "park", hi: "पार्क", roman: "paark", name: "Park", x: 47, y: 55, area: [36, 51, 28, 16] },
  { id: "temple", hi: "मंदिर", roman: "mandir", name: "Temple", x: 76, y: 45, area: [70, 34, 19, 15] },
  { id: "cinema", hi: "सिनेमा", roman: "cinema", name: "Film city", x: 101, y: 39, area: [94, 27, 15, 17] },
  { id: "police", hi: "थाना", roman: "thaana", name: "Police station", to: ["थाने", "thaane"], x: 115, y: 39, area: [109, 27, 11, 17] },
  { id: "farm", hi: "खेत", roman: "khet", name: "Farms", x: 29, y: 80, area: [4, 72, 52, 19] },
  { id: "ghat", hi: "घाट", roman: "ghaat", name: "River steps", x: 58, y: 80, area: [56, 72, 10, 18] },
  { id: "fort", hi: "किला", roman: "kila", name: "Old fort", to: ["किले", "kile"], x: 81, y: 84, area: [69, 72, 21, 18] },
  { id: "lake", hi: "झील", roman: "jheel", name: "Lake", x: 108, y: 74, area: [93, 72, 32, 18] },
];
export const placeAt = (x: number, y: number) => PLACES.find(({ area: [ax, ay, w, h] }) => x >= ax && y >= ay && x < ax + w && y < ay + h);
