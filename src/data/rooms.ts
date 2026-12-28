/** Something in a room. Press E beside it to learn its name. x and y are tiles inside the room. */
export interface Item { hi: string; roman: string; gloss: string; x: number; y: number; w: number; h: number; wall?: boolean; bed?: boolean; bell?: boolean }
export interface Room { id: string; hi: string; roman: string; name: string; /** the tile row and pixel centre of the door outside */ door: { x: number; y: number }; col: number; floor: [string, string]; wall: [string, string]; items: Item[] }

/** Rooms are 12 tiles wide and 9 high, including two rows of wall. They sit in hidden rows below the city. */
export const ROOM_W = 12, ROOM_H = 9, ROOM_ROW = 96;
export const ROOMS: Room[] = [
  { id: "home", hi: "नानी का घर", roman: "Naani ka ghar", name: "Inside Nani's house", door: { x: 696, y: 39 }, col: 4, floor: ["#c98f6a", "#b97d58"], wall: ["#f6c6b0", "#e59f86"], items: [
    { hi: "बिस्तर", roman: "bistar", gloss: "bed", x: 9, y: 3, w: 2, h: 3, bed: true }, { hi: "चूल्हा", roman: "choolha", gloss: "stove", x: 1, y: 2, w: 2, h: 1 }, { hi: "मटका", roman: "matka", gloss: "water pot", x: 3, y: 2, w: 1, h: 1 },
    { hi: "मेज़", roman: "mez", gloss: "table", x: 4, y: 5, w: 2, h: 1 }, { hi: "घड़ी", roman: "ghadi", gloss: "clock", x: 6, y: 1, w: 1, h: 1, wall: true }, { hi: "खिड़की", roman: "khidki", gloss: "window", x: 8, y: 1, w: 1, h: 1, wall: true } ] },
  { id: "medicine", hi: "दवाई की दुकान", roman: "davaai ki dukaan", name: "Verma ji's medicine shop", door: { x: 872, y: 39 }, col: 36, floor: ["#dfe8ea", "#c5d4d8"], wall: ["#cfe9f1", "#8ecae6"], items: [
    { hi: "अलमारी", roman: "almaari", gloss: "cupboard", x: 1, y: 2, w: 3, h: 1 }, { hi: "शीशी", roman: "sheeshi", gloss: "bottle", x: 5, y: 4, w: 1, h: 1 }, { hi: "तराज़ू", roman: "taraazoo", gloss: "weighing scales", x: 7, y: 4, w: 1, h: 1 },
    { hi: "कुर्सी", roman: "kursi", gloss: "chair", x: 10, y: 6, w: 1, h: 1 }, { hi: "पंखा", roman: "pankha", gloss: "fan", x: 9, y: 2, w: 1, h: 1 }, { hi: "किताब", roman: "kitaab", gloss: "book", x: 2, y: 6, w: 1, h: 1 } ] },
  { id: "temple", hi: "मंदिर", roman: "mandir", name: "Inside the temple", door: { x: 1224, y: 42 }, col: 68, floor: ["#f0dcb8", "#dcc298"], wall: ["#fff1d6", "#f07d2b"], items: [
    { hi: "घंटी", roman: "ghanti", gloss: "bell", x: 3, y: 3, w: 1, h: 1, bell: true }, { hi: "दीया", roman: "deeya", gloss: "oil lamp", x: 5, y: 2, w: 2, h: 1 }, { hi: "फूल", roman: "phool", gloss: "flowers", x: 8, y: 3, w: 1, h: 1 },
    { hi: "चटाई", roman: "chataai", gloss: "mat", x: 5, y: 5, w: 2, h: 1 }, { hi: "प्रसाद", roman: "prasaad", gloss: "blessed food", x: 10, y: 4, w: 1, h: 1 }, { hi: "जूते", roman: "joote", gloss: "shoes", x: 1, y: 7, w: 1, h: 1 } ] },
  { id: "cinema", hi: "सिनेमा", roman: "cinema", name: "Inside the cinema", door: { x: 1624, y: 36 }, col: 100, floor: ["#6d2a4f", "#5c2142"], wall: ["#4a2f6b", "#33204d"], items: [
    { hi: "परदा", roman: "parda", gloss: "screen", x: 3, y: 1, w: 6, h: 1, wall: true }, { hi: "कैमरा", roman: "camera", gloss: "camera", x: 1, y: 3, w: 1, h: 1 }, { hi: "कुर्सियाँ", roman: "kursiyaan", gloss: "chairs", x: 3, y: 5, w: 2, h: 1 },
    { hi: "रोशनी", roman: "roshni", gloss: "light", x: 10, y: 3, w: 1, h: 1 }, { hi: "मकई", roman: "makai", gloss: "corn", x: 10, y: 6, w: 1, h: 1 }, { hi: "तारा", roman: "taara", gloss: "star", x: 7, y: 5, w: 1, h: 1 } ] },
];
