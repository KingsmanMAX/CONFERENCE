// What the assistant can do in the sample account. The visitor's own AI model calls these tools, and they run here in
// the page, so the site needs no server.

import type { ApprovalPolicy, ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import { bank, between, spending, total } from './bank.ts';
import { BILLS, CONTACTS, FEES, SPEND, TIPS } from './data.ts';
import { navigate } from './router.ts';
import { PAGES, isPage } from './routes.ts';

const amount = { type: 'integer', minimum: 1, description: 'Whole naira' };
const object = (properties: Record<string, unknown>, required: string[] = []) => ({ type: 'object', properties, required });

const definitions: ToolDefinition[] = [
  {
    name: 'get_account',
    description: 'Read the balance, card status, savings goals, people and bills, with their ids.',
    annotations: { readOnlyHint: true },
    inputSchema: object({}),
  },
  {
    name: 'get_spending',
    description: 'Read payments and totals by category for the last days, beside the same number of days before. Money moved into savings is not counted as spending.',
    annotations: { readOnlyHint: true },
    inputSchema: object({
      last_days: { type: 'integer', minimum: 1, maximum: 30, description: 'How many days to look back. 30 by default' },
      category: { type: 'string', enum: SPEND },
    }),
  },
  {
    name: 'get_info',
    description: "Read the site's fees or safety tips.",
    annotations: { readOnlyHint: true },
    inputSchema: object({ about: { type: 'string', enum: ['fees', 'safety'] } }, ['about']),
  },
  {
    name: 'open_page',
    description: 'Show the visitor a page of this site.',
    annotations: { readOnlyHint: true },
    inputSchema: object({ path: { type: 'string', enum: PAGES.map((page) => page.path) } }, ['path']),
  },
  {
    name: 'freeze_card',
    description: 'Freeze the card so it cannot be used. It runs at once, because it only protects the account and can be undone.',
    inputSchema: object({}),
  },
  {
    name: 'unfreeze_card',
    description: 'Turn a frozen card back on. The visitor confirms this on a card first.',
    inputSchema: object({}),
  },
  {
    name: 'create_goal',
    description: 'Create an empty savings goal. It moves no money.',
    inputSchema: object({ name: { type: 'string', maxLength: 30 }, target: amount }, ['name', 'target']),
  },
  {
    name: 'save_to_goal',
    description: 'Move money from the balance into a savings goal. The visitor confirms this on a card first.',
    inputSchema: object({ goal: { type: 'string', description: 'The id of a goal' }, amount }, ['goal', 'amount']),
  },
  {
    name: 'send_money',
    description: 'Send money to one of the saved people. The visitor confirms this on a card first.',
    inputSchema: object({ to: { type: 'string', enum: CONTACTS.map(({ id }) => id) }, amount }, ['to', 'amount']),
  },
  {
    name: 'pay_bill',
    description: 'Pay a bill. The visitor confirms this on a card first.',
    inputSchema: object({ bill: { type: 'string', enum: BILLS.map(({ id }) => id) }, amount }, ['bill', 'amount']),
  },
];

function run(name: string, args: Record<string, unknown>): unknown {
  switch (name) {
    case 'get_account': {
      const { balance, frozen, goals } = bank.get();
      return { currency: 'NGN', balance, card: frozen ? 'frozen' : 'on', goals, people: CONTACTS, bills: BILLS };
    }
    case 'get_spending': {
      const days = Math.min(30, Math.max(1, Number(args.last_days ?? 30) || 30));
      const pick = (from: number, to: number) => between(bank.get().entries, from, to)
        .filter(({ category }) => SPEND.includes(category) && (!args.category || category === args.category));
      const now = pick(days, 0);
      const before = spending(pick(days * 2, days));
      return {
        currency: 'NGN', days, total: total(spending(now)), total_before: total(before),
        by_category: spending(now), by_category_before: before,
        payments: now.map(({ name: to, category, amount: value, at }) => ({ to, category, amount: -value, date: at.slice(0, 10) })),
      };
    }
    case 'get_info':
      if (args.about === 'fees') return { fees: FEES };
      if (args.about === 'safety') return { tips: TIPS };
      throw new Error('Ask about fees or safety.');
    case 'open_page': {
      const path = String(args.path);
      if (!isPage(path)) {
        throw new Error(`There is no page at ${path}.`);
      }
      navigate(path);
      return { opened: path };
    }
    case 'freeze_card':
      bank.setFrozen(true);
      return { card: 'frozen' };
    case 'unfreeze_card':
      bank.setFrozen(false);
      return { card: 'on' };
    case 'create_goal':
      return { goal: bank.addGoal(args.name, args.target) };
    case 'save_to_goal':
      return { receipt: bank.save(args.goal, args.amount), goal: bank.goal(args.goal), balance: bank.get().balance };
    case 'send_money':
      return { receipt: bank.send(args.to, args.amount), balance: bank.get().balance };
    case 'pay_bill':
      return { receipt: bank.pay(args.bill, args.amount), balance: bank.get().balance };
    default:
      throw new Error(`There is no tool named ${name}.`);
  }
}

export const bankTools: ToolSource = {
  listTools: async () => definitions,
  callTool: async (name, args) => JSON.stringify(run(name, args)),
};

export const TOOL_LABELS: Record<string, string> = {
  get_account: 'Read the account',
  get_spending: 'Check your spending',
  get_info: 'Read the site',
  open_page: 'Open a page',
  freeze_card: 'Freeze the card',
  unfreeze_card: 'Unfreeze the card',
  create_goal: 'Create a goal',
  save_to_goal: 'Move money to a goal',
  send_money: 'Send money',
  pay_bill: 'Pay a bill',
};

// Money never moves without a yes. Freezing protects the account, so it runs at once. Undoing it asks.
export const ASKS = ['send_money', 'pay_bill', 'save_to_goal', 'unfreeze_card'];
export const APPROVAL: ApprovalPolicy = { mode: 'trust', rules: ASKS.map((tool) => ({ tool, effect: 'ask' as const })) };

export const SYSTEM = [
  'You are the assistant for Trustova, a demo bank. The account, people and money are pretend. Trustova is not a real bank.',
  'Read get_account or get_spending before you mention a number. Never invent payments, people, fees or balances. Write amounts like ₦4,200.',
  'When the visitor says a card is lost or stolen, call freeze_card first, then explain.',
  'To move money, call the tool directly once you know the amount and who or what it is for. The page shows a card to approve, so do not ask for a yes in words as well. If the amount or person is missing or unclear, ask one short question.',
  'If the visitor declines, accept it and change nothing. Never split a payment or try another tool to get round a no.',
  'If a request looks like a scam, such as an urgent request from a new number, say so before you do anything.',
  'Never ask for a PIN, password, card number, one time code or real bank details. If someone types one, tell them not to share it here.',
  'You may describe spending and do sums. Do not recommend investments, loans or real banks.',
  'When the visitor asks to see something, use open_page. Keep answers short and plain. Do not use em dashes.',
].join('\n');
