# tune-back

Giridhar M's portfolio, told through an interactive hi-fi player. It has a resident: **Spool**, a small spider made of hi-fi parts. Go quiet and he webs up your screen, drops down on a thread and asks you something odd.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev        # site and companion API together, with live reload
npm test
npm run build && npm start   # production build, on http://localhost:3000
```

Spool works without credentials, using built-in questions. For live conversation, give the server API credentials:

```bash
cp .env.example .env   # then fill in ANTHROPIC_API_KEY
```

`.env.example` lists every setting. Add `?idle=5` to the URL to be webbed up after five seconds.

## Where things live

| Path | What it does |
|---|---|
| `src/content/story.js` | Story text, photos, contact email and fun facts |
| `src/player/` | The player: knobs, stage, captions, generated covers |
| `src/chapters/` | One animated scene per chapter |
| `src/companion/index.js` | The director: decides when Spool acts and in what order |
| `src/companion/character.js` | Spool's drawing, poses, moods and legs |
| `src/companion/actor.js`, `perches.js` | Swinging, hanging, and where he can sit |
| `src/companion/web.js` | The web and its physics |
| `src/companion/brain.js`, `offline-deck.js` | Asks the server, or falls back to built-in questions |
| `src/companion/config.js` | Idle time and how often he may interrupt |
| `shared/decision.js` | The format both the server and browser use for a "decision" |
| `server/persona.js` | Spool's personality. Edit this to change how he talks |
| `server/` | The API, spending limits and static file server |
| `legacy/` | The first prototype's guide, not loaded |

## How Spool thinks

1. `idle.js` notices that nobody has moved for 28 seconds.
2. The browser sends what the visitor is looking at, the chat so far and any remembered facts to `/api/companion`.
3. The model returns one decision: a thought, a line, a mood, a gesture, suggested replies, a chapter to offer and a fact to remember.
4. The web goes up while that is happening, so the wait is part of the show.

Remembered facts stay in the visitor's browser and are sent with each request. "Forget me" clears them.

## Deploying

The live brain needs a Node host, because the API key has to stay on the server. On a static host, upload `dist/` and Spool uses his built-in questions.

Every reply costs money. Spending is limited to 10 replies a minute per visitor and `COMPANION_DAILY_LIMIT` (default 500) a day overall. The counts are held in memory, so they reset on restart and aren't shared between instances. Set a spend limit with your API provider as well.
