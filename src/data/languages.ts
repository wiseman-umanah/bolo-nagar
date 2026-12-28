/** Every language the city can speak. All of them are supported by Saaras, Bulbul, Mayura and Sarvam 105B. */
export interface Language { id: string; code: string; name: string; native: string; script: string; /** The letters it is written in, to check answers. */ letters: RegExp }
const make = (id: string, name: string, native: string, script: string, letters: RegExp): Language => ({ id, code: `${id}-IN`, name, native, script, letters });
export const LANGUAGES: Language[] = [
  make("hi", "Hindi", "हिन्दी", "Devanagari", /[\u0900-\u097F]/), make("bn", "Bengali", "বাংলা", "Bengali", /[\u0980-\u09FF]/), make("ta", "Tamil", "தமிழ்", "Tamil", /[\u0B80-\u0BFF]/), make("te", "Telugu", "తెలుగు", "Telugu", /[\u0C00-\u0C7F]/),
  make("mr", "Marathi", "मराठी", "Devanagari", /[\u0900-\u097F]/), make("gu", "Gujarati", "ગુજરાતી", "Gujarati", /[\u0A80-\u0AFF]/), make("kn", "Kannada", "ಕನ್ನಡ", "Kannada", /[\u0C80-\u0CFF]/), make("ml", "Malayalam", "മലയാളം", "Malayalam", /[\u0D00-\u0D7F]/),
  make("pa", "Punjabi", "ਪੰਜਾਬੀ", "Gurmukhi", /[\u0A00-\u0A7F]/), make("od", "Odia", "ଓଡ଼ିଆ", "Odia", /[\u0B00-\u0B7F]/),
];
export const languageOf = (id: unknown): Language => LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];
