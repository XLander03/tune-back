# tune-back

Giridhar M's portfolio, told through an interactive hi-fi player. It has a resident: **Spool**, a small spider made of hi-fi parts. Go quiet and he webs up your screen, drops down on a thread and asks you something odd.

Built with TypeScript, Vite, GSAP and canvas, with a Hono API on Cloudflare Workers.

## Run it

Needs Node 24 or newer.

```bash
npm install
npm run dev       # site and API together, in Cloudflare's own runtime, with live reload
npm test
npm run check     # types, lint and formatting
npm run format    # fix formatting and imports
```

Spool works without credentials, using built-in questions. For live conversation, add an API key:

```bash
cp .dev.vars.example .dev.vars   # then fill in ANTHROPIC_API_KEY
```

Add `?idle=5` to the URL to be webbed up after five seconds. The model, daily limit and allowed origins are in `cloudflare.config.ts`.

## Where things live

| Path | What it does |
|---|---|
| `src/content/story.ts` | Story text, photos, contact email and fun facts |
| `src/player/` | The player: knobs, stage, captions, generated covers |
| `src/lib/voices.ts`, `sound.ts` | The sounds, and the mixer behind the mute button |
| `src/lib/haptics.ts`, `touch.ts` | What gets a click or a buzz, and how each phone vibrates |
| `src/chapters/` | One animated scene per chapter |
| `src/companion/index.ts` | The director: decides when Spool acts and in what order |
| `src/companion/character.ts` | Spool's drawing, poses, moods and legs |
| `src/companion/actor.ts`, `perches.ts` | Swinging, hanging, and where he can sit |
| `src/companion/web.ts` | The web and its physics |
| `src/companion/brain.ts`, `offline-deck.ts` | Asks the server, or falls back to built-in questions |
| `src/companion/typist.ts` | Says words at a talking pace while more are still arriving |
| `src/companion/config.ts` | Idle time and how often he may interrupt |
| `shared/decision.ts` | The format the Worker and browser share, and its checks |
| `worker/persona.ts` | Spool's personality. Edit this to change how he talks |
| `worker/app.ts`, `brain.ts`, `draft.ts` | The API, the model call, and reading a half-written reply |
| `worker/limits.ts`, `spending-guard.ts` | Spending limits, and the Durable Object that keeps count |
| `legacy/` | Earlier versions of the guide, not loaded |

## How Spool thinks

1. `idle.ts` notices that nobody has moved for 28 seconds.
2. The browser sends what the visitor is looking at, the chat so far and any remembered facts to `/api/companion`.
3. The model writes one decision: a thought, a line, a mood, a gesture, suggested replies, a chapter to offer and a fact to remember.
4. The thought and line are streamed as they are written, so he starts talking before the reply is finished. The rest is used only once the whole decision has been checked.
5. If anything fails, even half-way through a sentence, he switches to a built-in question.

Remembered facts stay in the visitor's browser and are sent with each request. "Forget me" clears them.

## Deploying

You need a Cloudflare account. The first deploy has to include the key:

```bash
npx cf auth login
npm run deploy -- --secrets-file .dev.vars
```

After that, `npm run deploy` is enough. It runs the checks and tests first. To go live without AI replies, leave the key empty in `.dev.vars`.

Every reply costs money. Spending is limited to 10 replies a minute per visitor and `COMPANION_DAILY_LIMIT` (default 500) a day overall. The daily count is stored, so it survives restarts and is shared by every Worker. Visitor addresses are only held in memory. Set a spend limit with your API provider as well.
