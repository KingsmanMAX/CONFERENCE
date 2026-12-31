# Fieldwork

A conference programme with an assistant that plans your two days. It is built with [AI Connect](https://github.com/tensorpass/aiconnect), so each visitor uses their own AI account and the site pays nothing per answer.

![The assistant asks before it swaps two sessions that clash](docs/assistant.png)

[Open the live demo](https://kingsmanmax.github.io/CONFERENCE/)

Fieldwork is a made up event. Its speakers and sessions are invented for this demo.

## What it does

- Shows two days, three rooms and 25 sessions, drawn to time.
- Builds your schedule by tapping sessions or asking the assistant.
- Spots clashes. The assistant never drops a session without asking you first.
- Saves your schedule in the browser and exports it to your calendar.

## Run it

```bash
npm install
npm run dev
```

The site key in `.env.production` is public and works only on this demo's domain and on localhost. To host your own copy, create a key for your domain and replace it, and change `base` in `vite.config.ts` to your path:

```bash
npx @tensorpass/aiconnect site-key your-domain.example
```

Without a key, visitors can still connect AI Wallet or OpenRouter.

## How it uses AI Connect

The assistant has five tools, in [`src/tools.ts`](src/tools.ts). They run in the page, so there is no server.

| Tool | What it does | Asks first |
| --- | --- | --- |
| `search_sessions` | Finds sessions by topic, day, room, format or time | No |
| `get_schedule` | Reads your schedule | No |
| `add_sessions` | Adds sessions to free slots and reports clashes | No |
| `swap_session` | Replaces the sessions a new one clashes with | Yes |
| `remove_session` | Takes a session off | Yes |

Three choices worth a look:

1. **Shared state.** The page and the tools use one store, so a session the assistant adds appears in the programme at once.
2. **Approval only where it matters.** Adding to a free slot is easy to undo, so it runs. Anything that removes a session shows a card with exactly what changes.
3. **Cards from data.** The session cards under an answer come from the tool's result, not from the model's words.

## Test

```bash
npm test
npm run build
```

## Credits

Built with help from Claude Opus 5.6. Released under the [MIT licence](LICENSE).
