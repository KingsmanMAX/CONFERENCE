# Trustova

A demo bank with an assistant that asks before any money moves. It is built with [AI Connect](https://github.com/tensorpass/aiconnect), so each visitor uses their own AI account and the site pays nothing per answer.

![The assistant shows the amount, the person and the balance after, then waits](docs/assistant.png)

[Open the live demo](https://kingsmanmax.github.io/CONFERENCE/)

**Trustova is not a real bank.** The account, people, shops, fees and money are invented. It has no login and asks for no bank details.

## What it does

- Eight linked pages: Home, Send, Save, Cards, Spending, Fees, Safety and a demo account.
- One sample account behind all of them. Freeze the card or send money anywhere and every page, the phones included, changes with it.
- A goal planner, a spending breakdown and a scam test.
- Moving illustrations built around the logo mark. One button pauses them, and they start paused for people whose device asks for less motion.

## How it uses AI Connect

The assistant's ten tools are in [`src/tools.ts`](src/tools.ts). They run in the page, so there is no server.

| Tools | Asks first |
| --- | --- |
| `get_account`, `get_spending`, `get_info`, `open_page` | No, they only read or show |
| `create_goal` | No, it moves no money |
| `freeze_card` | No, it protects the account and can be undone |
| `unfreeze_card` | Yes |
| `send_money`, `pay_bill`, `save_to_goal` | Yes |

Three choices worth a look:

1. **Protecting is instant, risk is not.** A lost card is frozen at once. Turning it back on needs a yes.
2. **The approval card reads the account, not the model.** The name, amount and balance after come from the site's own data.
3. **The store has the last word.** Every amount is checked in [`src/bank.ts`](src/bank.ts), so a wrong amount or an unknown person is refused whatever the model asks for.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

The site key in `.env.production` is public and works only on this demo's domain and on localhost. To host your own copy, create a key for your domain, replace it, and set `BASE_PATH` to your path:

```bash
npx @tensorpass/aiconnect site-key your-domain.example
```

## Credits

Designed in Figma by KingsmanMAX. Built with help from Claude Opus 5.6. Released under the [MIT licence](LICENSE).
