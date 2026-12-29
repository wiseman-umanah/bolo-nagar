# Bolo Nagar · बोलो नगर

**An open-world pixel city that teaches Indian languages by making you speak them.**

*Bolo* means *speak*. *Nagar* means "town". Bolo Nagar is a little city that only listens when you do — haggle for tomatoes, calm a grumpy cow, charm the auto driver — and every conversation teaches you a  new Indian language, one spoken word at a time.

![The bus arrives in Bolo Nagar](docs/arrival.png)

Built for the **Sarvam Year-End Hackathon**, *Learn a New Skill* track.

> **Status:** Indian languages are written live by Sarvam: [see how](#ten-languages).

## Why we're making this

Millions of Indian families are spread across languages. Children grow up in a city that speaks something different from their grandparents. People move states for work, or marry into a family with another mother tongue. Many of them *understand* a little, but freeze when it's their turn to speak.

Most language apps teach you to tap the right answer. Real life doesn't have four options. It has an auto driver asking "Kahaan jaana hai?" while people wait behind you.

Bolo Nagar gives you a safe place to practise that moment. You speak, the city understands you or it doesn't, and you try again. Nobody laughs except Nani, and she means well.

## What you do

The game opens like a short film. A country bus crosses the river at sunrise and drops you at the edge of town. Your phone buzzes: *"Gulaabi ghar, hara darvaaza."* Pink house, green door. Finding your Nani is the first thing you do by understanding your chosen Indian language.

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
| **Mayura** | `mayura:v1` | Turns your English into everyday spoken Indian Dialect, with transliteration to show how to say it |

We don't tell Saaras which line to expect, because hinting would make the score unfair.

## Ten languages

Press **L** (or pick one on the start screen) and the whole city changes language: Nani, the shopkeepers, the police, the taxi passengers, the map, the games and the lock-up puzzles. Each language keeps its own story, words and money, so you can learn two side by side.

| Language | Code | How it gets its words |
| --- | --- | --- |
| Hindi | `hi-IN` | Written into the game |
| Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia | `bn` `ta` `te` `mr` `gu` `kn` `ml` `pa` `od` | Written by Sarvam, from the Hindi script |

![Nani speaking Tamil](docs/tamil.png)

**How it works**

1. **Sarvam 105B** rewrites each line the way people really speak, and splits it into words with a pronunciation and a meaning for every tile.
2. The server checks the answer: right script, every word present, tiles that add up to the sentence. If it fails, **Mayura** translates that line instead.
3. **Bulbul** speaks it. Every character keeps the same voice in every language.
4. **Saaras** listens in that language, and the score works in every script, including numbers said as digits.
5. The browser keeps every line, so each one is only asked for once.

Hindi works without a key, by typing. The other languages need Sarvam to be connected, or a prepared language pack.

### Preparing a language in advance

With the game running (see below), this writes a whole language to `public/packs/`, so players never wait and the credits are only spent once. `SITE` can point at your local server or the live site:

```bash
npm run languages -- ta bn     # Tamil and Bengali
npm run languages              # all nine
```

### Checking the real service

```bash
npm run check:sarvam           # or: npm run check:sarvam -- ta
```

For each language this asks for a lesson, has Bulbul say it, lets Saaras listen to that voice, scores the result the way the game does, and gets a reply from Nani.

The bigger idea is that each language gets **its own district, not just its own words**: a Chennai beach that speaks Tamil, a Kolkata tram line that speaks Bengali, with local food, humour and manners.

## Run it

You need Node.js 20.9 or newer and a [Sarvam API key](https://indus.sarvam.ai).

```bash
npm install
cp .env.example .env    # then paste your key into .env
npm run dev             # open http://localhost:3000
```

Without a key the game opens in preview mode, and you type instead of speaking.

The `/api/*` endpoints are Cloudflare Pages Functions in `functions/`, not Next.js routes, so `next dev` serves the game without them. To try the real voice locally, build once and serve everything through Pages' local emulator:

```bash
cp .env .dev.vars       # Pages Functions read secrets from .dev.vars
npm run build
npx wrangler pages dev out   # open http://localhost:8788
```

**Put it online:** import the repository in Cloudflare Pages. Build command `npm run build`, output directory `out`. Add `SARVAM_API_KEY` (and optionally `NANI_VOICE`, `SARVAM_BASE_URL`) under Settings → Environment variables. The microphone only works on `https://` or `localhost`.

### Controls

| | Computer | Phone (turn it sideways) |
|---|---|---|
| Move | Arrow keys, WASD or click | Joystick under your left thumb, or tap |
| Run | `Shift` | Push the joystick all the way |
| Talk, pick up, get on, open doors | `E` | The big round button |
| Speak | Hold `Space` | Hold the talk button |
| Call your scooter | `V` | The Scooter button |
| All controls | `C` | Menu, then Controls |


Demo video: https://youtu.be/z2b5btwqnIw


## How it's built

Next.js, React and TypeScript, with Zustand for state. The city runs on a plain HTML canvas. There is no game engine, and there are no image files: **all the art and music is made in code**.

```
src/app            pages, styles and fonts
functions/api      the Sarvam endpoints, as Cloudflare Pages Functions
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
| `npm run check:sarvam` | Tests the real Sarvam service in every language |
| `npm run languages` | Prepares languages in advance |
| `npm run build` | Makes the production build |
| `npm run preview` | Packs the game into one HTML file |

## Privacy and limits

- **The Sarvam key stays on the server** and never reaches the browser.
- **Progress is saved in your own browser,** with no account or database. Clearing browser data or switching device starts fresh.
- **Recordings go to Sarvam** to be turned into text. This app does not store them.
- **The clarity score shows what Sarvam understood.** It does not grade your accent.
- **Each visitor is limited** to 50 requests a minute, counted in memory. It's a basic guard for the hackathon.


Fonts: Baloo 2 and Jersey 15, both under the SIL Open Font License (see `public/fonts`).
