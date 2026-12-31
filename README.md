# TableMark Conference

A sample ESG conference site with an assistant that plans your day. It is built with [AI Connect](https://github.com/tensorpass/aiconnect), so each visitor uses their own AI account and the site pays nothing per answer.

![The assistant asks before it swaps two sessions that clash](docs/assistant.png)

[Open the live demo](https://kingsmanmax.github.io/CONFERENCE/about/)

TableMark Conference is a demo. The event, its speakers and its sessions are invented. ESG stands for environmental, social and governance.

## What it does

- Has 26 linked pages: tracks, sessions, speakers, awards, resources and a personal pass.
- Builds your schedule from any session, or by asking the assistant.
- Spots clashes. The assistant never drops a session without asking you first.
- Opens the right page for you when you ask the assistant to show you something.
- Scores a six question ESG check and lets the assistant plan around the result.
- Moves: spinning turbines, drifting leaves and a footprint that blows into place. One button pauses it all, and it starts paused for people whose device asks for less motion.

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

The assistant has seven tools, in [`src/tools.ts`](src/tools.ts). They run in the page, so there is no server.

| Tool | What it does | Asks first |
| --- | --- | --- |
| `search_sessions` | Finds sessions by track, focus area, format or time | No |
| `get_info` | Reads the speakers, awards, ESG terms and focus areas | No |
| `open_page` | Opens a page of the site | No |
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

Designed in Figma by KingsmanMAX. Built with help from Claude Opus 5.6.

The code is released under the [MIT licence](LICENSE). The photos in `src/images` are stock images and are not covered by it.
