export interface ShopItem { id: "rangoli" | "cycle" | "lights" | "peacock" | "fountain" | "elephant"; hi: string; roman: string; name: string; cost: number; x?: number; y?: number; w?: number; h?: number; walk?: boolean }
/** Things to buy for the city. x and y are tiles. */
export const SHOP: ShopItem[] = [
  { id: "rangoli", hi: "रंगोली", roman: "rangoli", name: "Chalk art for Nani's door", cost: 60, x: 43, y: 41, w: 2, walk: true },
  { id: "cycle", hi: "साइकिल", roman: "cycle", name: "A bicycle. Go faster on foot, always", cost: 120, x: 46, y: 41, w: 2 },
  { id: "lights", hi: "बत्तियाँ", roman: "battiyaan", name: "Coloured lights for the bazaar", cost: 160 },
  { id: "peacock", hi: "मोर", roman: "mor", name: "A peacock by the river", cost: 250, x: 70, y: 42, w: 1 },
  { id: "fountain", hi: "फ़व्वारा", roman: "favvaara", name: "A fountain for the square", cost: 400, x: 53, y: 48, w: 2, h: 2 },
  { id: "elephant", hi: "हाथी", roman: "haathi", name: "An elephant for the temple", cost: 700, x: 79, y: 47, w: 3 },
];
