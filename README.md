# Bolo Nagar · बोलो नगर

**An open-world pixel city that teaches Indian languages by making you speak them.**

*Bolo* means "speak". *Nagar* means "town". In Bolo Nagar, nothing happens until you say it out loud: not the tomatoes, not the taxi fare, not the cow standing on the bridge.

![The bus arrives in Bolo Nagar](docs/arrival.png)

Built for the **Sarvam Year-End Hackathon**, *Learn a New Skill* track.

> **Status:** Hindi is fully playable. The game is designed to grow into other Indian languages, and [the plan is below](#more-languages).

## Why we're making this

Millions of Indian families are spread across languages. Children grow up in a city that speaks something different from their grandparents. People move states for work, or marry into a family with another mother tongue. Many of them *understand* a little, but freeze when it's their turn to speak.

Most language apps teach you to tap the right answer. Real life doesn't have four options. It has an auto driver asking "Kahaan jaana hai?" while people wait behind you.

Bolo Nagar gives you a safe place to practise that moment. You speak, the city understands you or it doesn't, and you try again. Nobody laughs except Nani, and she means well.

## What you do

The game opens like a short film. A country bus crosses the river at sunrise and drops you at the edge of town. Your phone buzzes: *"Gulaabi ghar, hara darvaaza."* Pink house, green door. Finding your Nani is the first thing you do by understanding Hindi.

| In the city | What you practise |
|---|---|
| **Errands:** buy vegetables, get medicine, bring it all home for dinner | Speaking full sentences |
| **Haggling:** the clearer you speak, the lower the price | Speaking clearly |
| **Taxi driving:** passengers name a place, and you must know where it is | Listening under time pressure |
| **Inspector Yadav:** drive badly and he chases you. Apologise, pay ₹50, or go to the lock-up | Speaking under pressure |
| **The lock-up:** solve word puzzles to leave sooner | Word order, vocabulary, listening |
| **Word cricket, chai rush, matching pairs** | Recall, listening, reading |
| **Going indoors:** Nani's house, the medicine shop, the temple and the cinema, where everything has a name to learn | Everyday words |
| **Passers-by:** say namaste to anyone, and they stay and chat until you walk away | Small talk |
| **Free chat:** once you finish someone's story, talk to them about anything | Real conversation |
| **"How do I say...?"** Type it in English, learn to say it | The words *you* need |

![Riding through the city](docs/ride.png)

![A taxi passenger asks for a place](docs/taxi.png)

## How it teaches

1. **Meaning first.** Every line shows the script, how to say it, and what each word means.
2. **You say it.** There's no multiple choice in a conversation. You hold the button and speak.
3. **Honest feedback, word by word.** Green was understood, yellow was close, pink was missed.
4. **The help fades.** From Day 2, words you've said clearly twice are hidden, so you have to remember them.
5. **It comes back.** Words return in new errands, games and puzzles. Ones you know less well come up more often.
6. **A reason to care.** Words earn money, open bridges and make friends.

It never runs out: each new day builds fresh errands, and free chat has no script.

## The city

- **128 × 92 tiles and 15 named places,** from the bazaar and temple to a railway station, film city, tea gardens, farms, a fort and a lake
- **14 characters,** including a cow with strong opinions. The people each have their own voice and personality
- **Morning, afternoon, evening and night,** with street lamps, rain on some days, and fireworks when you finish a day's story
- **A scooter and an auto rickshaw to drive,** through traffic, with a horn and three radio stations
- **Nobody ever gets hurt.** People jump clear and tell you off
- **Share your missions** with friends, with your certificate attached on phones that allow it
- Works on computers and on phones, with a joystick

![The city map, labelled in Hindi](docs/map.png)

## How Sarvam powers it

The game is a conversation with Sarvam from start to finish.

```
You speak  →  Saaras     turns your voice into text
           →  our scorer compares it with the line, word by word
           →  Sarvam 105B decides how the character reacts
           →  Bulbul     says it in that character's voice
```

| Sarvam product | Model | What it does here |
|---|---|---|
| **Saaras** | `saaras:v4` | Hears the player in conversations, cricket and the lock-up |
| **Bulbul** | `bulbul:v4-flash` | A different voice for each person, plus slow and normal examples of your own line |
| **Sarvam 105B** | `sarvam-105b-conversations` | In-character reactions and open conversation, with a suggested next line |
| **Mayura** | `mayura:v1` | Turns your English into everyday spoken Hindi, with transliteration to show how to say it |

We don't tell Saaras which line to expect, because hinting would make the score unfair.

## More languages

Hindi comes first. The city, art, driving, clock and games don't depend on a language, so a new one mostly means new words and voices.

These are the languages we want to add. Sarvam's documentation lists speech, voice and translation support for all of them:

| Language | Code | Status |
|---|---|---|
| Hindi | `hi-IN` | **Playable now** |
| Tamil | `ta-IN` | Planned |
| Telugu | `te-IN` | Planned |
| Bengali | `bn-IN` | Planned |
| Marathi | `mr-IN` | Planned |
| Kannada | `kn-IN` | Planned |
| Malayalam | `ml-IN` | Planned |
| Gujarati | `gu-IN` | Planned |
| Punjabi | `pa-IN` | Planned |
| Odia | `od-IN` | Planned |

The bigger idea is that each language gets **its own district or city, not just translated text**: a Chennai beach that speaks Tamil, a Kolkata tram line that speaks Bengali, with local food, humour and manners.

### Adding a language

1. **Words and stories** in `src/data`: characters, daily errands, places, street talk. Written or checked by a native speaker, never only machine-translated.
2. **The language code** in `src/server/sarvam.ts`, and the prompts and reply format in the same file, which currently ask for Hindi in Devanagari.
3. **A voice for each character** in `src/server/people.ts`.
4. **Spelling rules** in `src/lib/score.ts`, so different spellings of the same word still count. It handles Devanagari and Latin letters today.
5. **A font** for the script in `public/fonts`.

## Run it

You need Node.js 20.9 or newer and a [Sarvam API key](https://indus.sarvam.ai).

```bash
npm install
cp .env.example .env    # then paste your key into .env
npm run dev             # open http://localhost:3000
```

Without a key the game opens in preview mode, and you type instead of speaking.

**Put it online:** import the repository in Vercel, add `SARVAM_API_KEY` under Environment Variables, and deploy. The microphone only works on `https://` or `localhost`.

### Controls

| | Computer | Phone (turn it sideways) |
|---|---|---|
| Move | Arrow keys, WASD or click | Joystick under your left thumb, or tap |
| Run | `Shift` | Push the joystick all the way |
| Talk, pick up, get on, open doors | `E` | The big round button |
| Speak | Hold `Space` | Hold the talk button |
| Call your scooter | `V` | The Scooter button |
| All controls | `C` | Menu, then Controls |

## How it's built

Next.js, React and TypeScript, with Zustand for state. The city runs on a plain HTML canvas. There is no game engine, and there are no image files: **all the art and music is made in code**.

```
src/app            pages, styles and API routes
src/components     hud/ talk/ dialogs/ cinema/ arcade/ jail/
src/data           characters, daily errands, places, puzzles, shop
src/game/art       every picture, drawn pixel by pixel
src/game/world     the map and path finding
src/game/engine    arrival movie, walking, driving, traffic, police, taxi, rooms, sky, drawing
src/store          saved progress, quests and conversations
src/server         Sarvam, character personalities and request checks
tests              scoring, a full year of generated days, and puzzles
```

| Command | What it does |
|---|---|
| `npm test` | Checks scoring, every line in 366 generated days, and the puzzles |
| `npm run typecheck` | Checks types |
| `npm run build` | Makes the production build |
| `npm run preview` | Packs the game into one HTML file |

## Privacy and limits

- **The Sarvam key stays on the server** and never reaches the browser.
- **Progress is saved in your own browser,** with no account or database. Clearing browser data or switching device starts fresh.
- **Recordings go to Sarvam** to be turned into text. This app does not store them.
- **The clarity score shows what Sarvam understood.** It does not grade your accent.
- **Each visitor is limited** to 50 requests a minute, counted in memory. It's a basic guard, so watch your credits if you share the link widely.
- **The Hindi was drafted with AI** and needs a native speaker's review.

## What's next

- A native speaker's review of every Hindi line
- A second language, with its own district
- Longer stories, and more people to meet

Fonts: Baloo 2 and Jersey 15, both under the SIL Open Font License (see `public/fonts`).
