import type { Line, Person } from "./types";

/* Everyone in the city and what they say. Have a Hindi speaker check any change. */
const I_AM = "हूँ|hoon|am", NANI = "नानी|Naani|Grandma";

export const PEOPLE: Record<string, Person> = {
  nani: {
    name: "Nani", x: 44, y: 40,
    hello: ["बोलो बेटा, क्या बात है?", "Bolo beta, kya baat hai?", "Tell me, dear, what is it?"],
    tryLine: ["आप क्या कर रही हैं?", "aap kya kar rahi hain?", "What are you doing?"],
    beats: [
      { id: "hello", say: ["अरे वाह! इतने दिनों बाद! पहले नानी को नमस्ते तो करो।", "Are waah! Itne dinon baad! Pehle Naani ko namaste to karo.", "Oh wow, after so many days! First, say namaste to your Nani."],
        words: ["नमस्ते|namaste|hello", NANI, "आप|aap|you", "कैसी|kaisi|how", "हैं|hain|are"], english: "Hello Nani, how are you?" },
      { id: "errand", say: ["घर में टमाटर नहीं हैं, और मेरी दवाई भी ख़त्म! बाज़ार से ला दो।", "Ghar mein tamaatar nahin hain, aur meri davaai bhi khatm! Baazaar se laa do.", "There are no tomatoes at home, and my medicine is finished too! Get them from the bazaar."],
        words: ["ठीक|theek|all right", "है|hai|is", NANI, "मैं|main|I", { m: "लाता|laata|bring", f: "लाती|laati|bring" }, I_AM], english: "All right Nani, I'll bring them.",
        win: { money: 100, note: "Nani gave you ₹100. Find Kamla Aunty and Verma ji in the bazaar." } },
      { id: "food", needs: ["tomato", "medicine"], say: ["वाह! सब सामान आ गया! चलो, अब खाना खाओ।", "Waah! Sab saamaan aa gaya! Chalo, ab khaana khaao.", "Wonderful, everything is here! Come, eat now."],
        words: ["खाना|khaana|food", "बहुत|bahut|very", "स्वादिष्ट|svaadisht|delicious", "है|hai|is", NANI], english: "The food is delicious, Nani." },
      { id: "goodbye", needs: ["tomato", "medicine"], say: ["अब फिर कब आना होगा?", "Ab phir kab aana hoga?", "So when will you come again?"],
        words: ["जल्दी|jaldi|soon", { m: "आऊँगा|aaoonga|I will come", f: "आऊँगी|aaoongi|I will come" }, NANI, "आपकी|aapki|your", "बहुत|bahut|very much", "याद|yaad|memory", "आती|aati|comes", "है|hai|is"], english: "I'll come soon, Nani. I miss you so much.",
        win: { finish: true } },
    ],
  },
  kamla: {
    name: "Kamla Aunty", x: 54, y: 43,
    hello: ["आओ आओ! ताज़ी सब्ज़ी देखो!", "Aao aao! Taazi sabzi dekho!", "Come, come! Look at these fresh vegetables!"],
    tryLine: ["आज क्या ताज़ा है?", "aaj kya taaza hai?", "What's fresh today?"],
    beats: [
      { id: "buy", after: "nani.errand", say: ["ताज़े टमाटर! लाल लाल टमाटर! क्या चाहिए, बेटा?", "Taaze tamaatar! Laal laal tamaatar! Kya chaahiye, beta?", "Fresh tomatoes! Red, red tomatoes! What do you need, dear?"],
        words: ["मुझे|mujhe|to me", "एक|ek|one", "किलो|kilo|kilo", "टमाटर|tamaatar|tomatoes", "चाहिए|chaahiye|needed"], english: "I need one kilo of tomatoes." },
      { id: "haggle", after: "nani.errand", haggle: { full: 40, good: 25, great: 20 }, say: ["एक किलो? चालीस रुपये!", "Ek kilo? Chaalees rupaye!", "One kilo? Forty rupees!"],
        words: ["बहुत|bahut|very", "महंगा|mehnga|expensive", "है|hai|is", "थोड़ा|thoda|a little", "कम|kam|less", "कीजिए|keejiye|please do"], english: "That's too expensive. Lower it a little, please.", skip: "Pay ₹40",
        win: { item: "tomato", note: "You got the tomatoes" } },
    ],
  },
  verma: {
    name: "Verma ji", x: 55, y: 39,
    hello: ["नमस्ते जी, सब ठीक है न?", "Namaste ji, sab theek hai na?", "Hello, is everything all right?"],
    tryLine: ["जी हाँ, सब ठीक है", "ji haan, sab theek hai", "Yes, everything is fine"],
    beats: [
      { id: "knee", after: "nani.errand", say: ["नमस्ते! बताइए, क्या हुआ?", "Namaste! Bataaiye, kya hua?", "Hello! Tell me, what's the matter?"],
        words: [NANI, "के|ke|'s", "घुटनों|ghutnon|knees", "में|mein|in", "दर्द|dard|pain", "है|hai|is"], english: "Nani's knees are hurting." },
      { id: "pay", after: "nani.errand", say: ["अच्छा, नानी की वही पुरानी दवाई। यह लीजिए।", "Achchha, Naani ki vahi puraani davaai. Yeh leejiye.", "Ah, Nani's usual medicine. Here you are."],
        words: ["कितने|kitne|how much", "पैसे|paise|money", "हुए|hue|came to"], english: "How much is it?",
        win: { item: "medicine", cost: 30, note: "You got Nani's medicine for ₹30" } },
    ],
  },
  raju: {
    name: "Raju Bhaiya", x: 62, y: 43, side: "Have a chai with Raju",
    hello: ["और बताओ! चाय कैसी लगी?", "Aur bataao! Chaay kaisi lagi?", "So tell me! How was the chai?"],
    tryLine: ["चाय बहुत अच्छी थी", "chaay bahut achchhi thi", "The chai was very good"],
    beats: [
      { id: "order", say: ["गरम चाय! अदरक वाली, इलायची वाली!", "Garam chaay! Adrak vaali, ilaaychi vaali!", "Hot chai! Ginger chai, cardamom chai!"],
        words: ["एक|ek|one", "अदरक|adrak|ginger", "वाली|vaali|kind", "चाय|chaay|tea", "दीजिए|deejiye|please give"], english: "One ginger chai, please." },
      { id: "sugar", say: ["अभी लो! चीनी कितनी?", "Abhi lo! Cheeni kitni?", "Coming up! How much sugar?"],
        words: ["चीनी|cheeni|sugar", "कम|kam|less", "भैया|bhaiya|brother"], english: "Less sugar, brother.",
        win: { item: "chai", cost: 10, fast: true, note: "Chai power! You walk faster now" } },
    ],
  },
  salim: {
    name: "Salim Bhai", x: 59, y: 48, side: "Ride in Salim's auto",
    hello: ["बैठो बैठो! मीटर से चलेंगे!", "Baitho baitho! Meter se chalenge!", "Sit, sit! We'll go by the meter!"],
    tryLine: ["आपका ऑटो बहुत अच्छा है", "aapka auto bahut achchha hai", "Your auto is very nice"],
    beats: [
      { id: "ride", say: ["ऑटो! ऑटो! कहाँ जाना है?", "Auto! Auto! Kahaan jaana hai?", "Auto! Auto! Where do you want to go?"],
        words: ["मुझे|mujhe|to me", "मंदिर|mandir|temple", "जाना|jaana|to go", "है|hai|is"], english: "I want to go to the temple.",
        win: { cost: 10, ride: { place: "temple" }, note: "Salim drove you to the temple" } },
    ],
  },
  pinky: {
    name: "Pinky", x: 46, y: 52, side: "Find Pinky's ball",
    hello: ["चलो, क्रिकेट खेलते हैं!", "Chalo, cricket khelte hain!", "Come on, let's play cricket!"],
    tryLine: ["चलो, खेलते हैं!", "chalo, khelte hain!", "Come on, let's play!"],
    beats: [
      { id: "lost", say: ["मेरी गेंद खो गई! तालाब के पास गिरी थी।", "Meri gend kho gayi! Taalaab ke paas giri thi.", "I lost my ball! It fell near the pond."],
        words: ["मैं|main|I", { m: "ढूँढता|dhoondhta|search", f: "ढूँढती|dhoondhti|search" }, I_AM], english: "I'll look for it.",
        win: { hunt: "ball", note: "Look for a red ball by the pond" } },
      { id: "found", needs: ["ball"], say: ["मेरी गेंद मिली क्या?", "Meri gend mili kya?", "Did you find my ball?"],
        words: ["यह|yeh|this", "लो|lo|take", "तुम्हारी|tumhaari|your", "गेंद|gend|ball"], english: "Here's your ball.",
        win: { gives: "ball", note: "You made a friend" } },
    ],
  },
  dada: {
    name: "Sharma Dada", x: 73, y: 44, side: "Hear Sharma Dada's story",
    hello: ["आओ, थोड़ी देर बैठो।", "Aao, thodi der baitho.", "Come, sit for a while."],
    tryLine: ["आप कैसे हैं, दादा जी?", "aap kaise hain, Daada ji?", "How are you, Dada ji?"],
    beats: [
      { id: "who", say: ["आओ, बैठो! किसके घर से हो?", "Aao, baitho! Kiske ghar se ho?", "Come, sit! Whose family are you from?"],
        words: ["मैं|main|I", NANI, { m: "का|ka|'s", f: "की|ki|'s" }, { m: "नाती|naati|grandson", f: "नातिन|naatin|granddaughter" }, I_AM], english: { m: "I'm Nani's grandson.", f: "I'm Nani's granddaughter." } },
      { id: "story", say: ["अरे! तुम्हारी नानी बचपन में बहुत शरारती थी!", "Are! Tumhaari Naani bachpan mein bahut sharaarati thi!", "Oh! Your Nani was very naughty as a child!"],
        words: ["कोई|koi|some", "कहानी|kahaani|story", "सुनाइए|sunaaiye|please tell", "दादा|Daada|Grandpa", "जी|ji|sir"], english: "Tell me a story, Dada ji.",
        win: { item: "photo", note: "Dada gave you an old photo of Nani up a mango tree" } },
    ],
  },
  cow: {
    name: "Gauri the cow", x: 65, y: 45, side: "Get past the cow",
    hello: ["मूँऊऊ।", "Moooo.", "(She looks pleased with herself.)"],
    beats: [
      { id: "move", say: ["मूँऊऊऊ!", "Moooooo!", "(She is standing on the road and has no plans to leave.)"],
        words: ["गाय|gaay|cow", "माता|maata|mother", "थोड़ा|thoda|a little", "हटिए|hatiye|please move"], english: "Mother cow, please move a little.",
        win: { cowMoves: true, note: "The bridge is clear" } },
    ],
  },
  yadav: {
    name: "Inspector Yadav", x: 114, y: 38, side: "Meet Inspector Yadav",
    hello: ["क्या हाल है? सब ठीक?", "Kya haal hai? Sab theek?", "How are things? All well?"],
    tryLine: ["जी साहब, सब ठीक है", "ji saahab, sab theek hai", "Yes sir, all is well"],
    beats: [
      { id: "helmet", say: ["रुको! हेलमेट कहाँ है?", "Ruko! Helmet kahaan hai?", "Stop! Where is your helmet?"],
        words: ["माफ़|maaf|forgive", "कीजिए|keejiye|please do", "साहब|saahab|sir", "कल|kal|tomorrow", { m: "पहनूँगा|pehnoonga|I will wear", f: "पहनूँगी|pehnoongi|I will wear" }], english: "Sorry sir, I'll wear it tomorrow.",
        win: { note: "He's letting you off. This time" } },
    ],
  },
  meena: {
    name: "Meena Madam", x: 17, y: 16, side: "Ask for a train ticket",
    hello: ["नमस्ते! स्टेशन में आपका स्वागत है।", "Namaste! Station mein aapka svaagat hai.", "Hello! Welcome to the station."],
    tryLine: ["अगली गाड़ी कब है?", "agli gaadi kab hai?", "When is the next train?"],
    beats: [
      { id: "ticket", say: ["अगला! कहाँ का टिकट?", "Agla! Kahaan ka ticket?", "Next! A ticket to where?"],
        words: ["मुझे|mujhe|to me", "दिल्ली|Dilli|Delhi", "का|ka|'s", "टिकट|ticket|ticket", "चाहिए|chaahiye|needed"], english: "I need a ticket to Delhi." },
      { id: "tomorrow", say: ["अरे! दिल्ली की गाड़ी तो अब कल है!", "Are! Dilli ki gaadi to ab kal hai!", "Oh! The next Delhi train is tomorrow!"],
        words: ["कोई|koi|any", "बात|baat|matter", "नहीं|nahin|not", "मैं|main|I", "कल|kal|tomorrow", { m: "आऊँगा|aaoonga|I will come", f: "आऊँगी|aaoongi|I will come" }], english: "No problem, I'll come tomorrow.",
        win: { note: "Now you can buy a train ticket anywhere" } },
    ],
  },
  bunty: {
    name: "Director Bunty", x: 102, y: 38, side: "Act in Bunty's film",
    hello: ["तुम्हारा चेहरा! हीरो वाला चेहरा!", "Tumhaara chehra! Hero vaala chehra!", "Your face! It's a hero's face!"],
    tryLine: ["अगली फ़िल्म कब है?", "agli film kab hai?", "When is the next film?"],
    beats: [
      { id: "take1", say: ["कैमरा! ऐक्शन! डायलॉग बोलो!", "Camera! Action! Dialogue bolo!", "Camera! Action! Say your line!"],
        words: ["मैं|main|I", "वापस|vaapas|back", "आ|aa|come", { m: "गया|gaya|have", f: "गई|gayi|have" }, "हूँ|hoon|am"], english: "I am BACK." },
      { id: "take2", say: ["कट! अब थोड़े ग़ुस्से से!", "Cut! Ab thode gusse se!", "Cut! Now with a little anger!"],
        words: ["यह|yeh|this", "गली|gali|lane", "मेरी|meri|mine", "है|hai|is"], english: "This lane is MINE.",
        win: { money: 80, note: "Bunty paid you ₹80. A star is born" } },
    ],
  },
  harpal: {
    name: "Harpal ji", x: 31, y: 80, side: "Find Harpal ji's buffalo",
    hello: ["राम राम! खेत देखने आओ!", "Raam Raam! Khet dekhne aao!", "Greetings! Come and see the fields!"],
    tryLine: ["आपका खेत बहुत सुंदर है", "aapka khet bahut sundar hai", "Your farm is very beautiful"],
    beats: [
      { id: "lost", say: ["राम राम! मेरी भैंस भाग गई!", "Raam Raam! Meri bhains bhaag gayi!", "Greetings! My buffalo has run away!"],
        words: ["भैंस|bhains|buffalo", "किस|kis|which", "तरफ़|taraf|direction", "गई|gayi|went"], english: "Which way did the buffalo go?",
        win: { hunt: "buffalo", note: "She loves water. Try the river steps" } },
      { id: "found", needs: ["buffalo"], say: ["मेरी भैंस मिल गई क्या?", "Meri bhains mil gayi kya?", "Did you find my buffalo?"],
        words: ["हाँ|haan|yes", "यह|yeh|this", "रही|rahi|here is", "आपकी|aapki|your", "भैंस|bhains|buffalo"], english: "Yes, here is your buffalo.",
        win: { gives: "buffalo", money: 60, note: "Harpal ji gave you ₹60 and a big smile" } },
    ],
  },
  kishan: {
    name: "Kishan the boatman", x: 63, y: 80, side: "Cross the river by boat",
    hello: ["नदी आज शांत है।", "Nadi aaj shaant hai.", "The river is calm today."],
    tryLine: ["आपकी नाव बहुत अच्छी है", "aapki naav bahut achchhi hai", "Your boat is very nice"],
    beats: [
      { id: "cross", say: ["नाव! नाव! उस पार चलना है?", "Naav! Naav! Us paar chalna hai?", "Boat! Boat! Want to go across?"],
        words: ["हाँ|haan|yes", "भैया|bhaiya|brother", "मुझे|mujhe|to me", "किले|kile|fort", "तक|tak|as far as", "जाना|jaana|to go", "है|hai|is"], english: "Yes brother, I want to go to the fort.",
        win: { cost: 10, ride: { place: "fort", by: "boat" }, note: "Kishan is rowing you across" } },
    ],
  },
  gupta: {
    name: "Gupta ji", x: 18, y: 50, side: "Try Gupta ji's sweets",
    hello: ["आइए आइए! मुँह मीठा कीजिए!", "Aaiye aaiye! Munh meetha keejiye!", "Come, come! Have something sweet!"],
    tryLine: ["सबसे अच्छी मिठाई कौन सी है?", "sabse achchhi mithaai kaun si hai?", "Which sweet is the best?"],
    beats: [
      { id: "order", say: ["गरम जलेबी! ताज़े लड्डू! क्या दूँ?", "Garam jalebi! Taaze laddoo! Kya doon?", "Hot jalebi! Fresh laddoos! What shall I give you?"],
        words: ["दो|do|two", "जलेबी|jalebi|jalebi", "और|aur|and", "एक|ek|one", "लड्डू|laddoo|laddoo", "दीजिए|deejiye|please give"], english: "Two jalebis and one laddoo, please." },
      { id: "taste", say: ["बताइए, स्वाद कैसा है?", "Bataaiye, svaad kaisa hai?", "Tell me, how does it taste?"],
        words: ["बहुत|bahut|very", "मीठा|meetha|sweet", "है|hai|is", "मज़ा|maza|fun", "आ|aa|come", "गया|gaya|became"], english: "It's so sweet. I love it!",
        win: { cost: 20, fast: true, note: "Sugar rush! You run faster today" } },
    ],
  },
};

/** Used when Sarvam isn't connected or doesn't answer. */
export const STOCK: Record<"great" | "good" | "poor" | "cow", Line[]> = {
      great: [["वाह! क्या बात है!", "Waah! Kya baat hai!", "Wow! Excellent!"], ["शाबाश! बहुत बढ़िया हिंदी!", "Shaabaash! Bahut badhiya Hindi!", "Bravo! Very good Hindi!"]],
      good: [["ठीक है, समझ आ गया!", "Theek hai, samajh aa gaya!", "All right, I understood!"], ["थोड़ा टेढ़ा था, पर प्यारा था!", "Thoda tedha tha, par pyaara tha!", "A little crooked, but sweet!"]],
      poor: [["क्या? फिर से बोलो!", "Kya? Phir se bolo!", "What? Say it again!"], ["यह कौन सी भाषा थी?", "Yeh kaun si bhaasha thi?", "Which language was that?"]],
      cow: [["मूँ! मूँऊ!", "Moo! Moooo!", "(She understood every word.)"], ["मूँ?", "Moo?", "(She did not understand.)"]],
};
