// The sample bank. The page and the assistant's tools share this one store, so a change made by either shows in both.
// It lives in this browser only.

import { useSyncExternalStore } from 'react';
import { BILLS, CONTACTS, SPEND, naira, sample } from './data.ts';
import type { Category, Entry, Goal, State } from './data.ts';

const STORAGE_KEY = 'trustova-demo';
const DAY = 86400000;

function read(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as State | null;
    if (saved && Number.isFinite(saved.balance) && Array.isArray(saved.goals) && Array.isArray(saved.entries)) {
      return saved;
    }
  } catch {
    // Private windows can refuse storage. The sample account then lasts until the page closes.
  }
  return sample();
}

let state = read();
const listeners = new Set<() => void>();

function write(next: State) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // See read().
  }
  listeners.forEach((listener) => listener());
}

function checkAmount(amount: unknown): number {
  if (typeof amount !== 'number' || !Number.isInteger(amount) || amount < 1) {
    throw new Error('The amount must be a whole number of naira, 1 or more.');
  }
  if (amount > state.balance) {
    throw new Error(`There is not enough money. The balance is ${naira(state.balance)}.`);
  }
  return amount;
}

function take(name: string, category: Category, amount: number, goals = state.goals): Entry {
  const entry: Entry = { id: crypto.randomUUID(), name, category, amount: -amount, at: new Date().toISOString() };
  write({ ...state, goals, balance: state.balance - amount, entries: [entry, ...state.entries] });
  return entry;
}

function find<T extends { id: string; name: string }>(list: T[], id: unknown, kind: string): T {
  const item = list.find((other) => other.id === id);
  if (!item) {
    throw new Error(`There is no ${kind} with the id ${JSON.stringify(id)}. The ids are: ${list.map((other) => other.id).join(', ')}.`);
  }
  return item;
}

export const bank = {
  get: (): State => state,
  contact: (id: unknown) => find(CONTACTS, id, 'person'),
  bill: (id: unknown) => find(BILLS, id, 'bill'),
  goal: (id: unknown): Goal => find(state.goals, id, 'goal'),

  // Each check runs before anything changes.
  send(contactId: unknown, amount: unknown): Entry {
    const contact = bank.contact(contactId);
    return take(contact.name, 'People', checkAmount(amount));
  },
  pay(billId: unknown, amount: unknown): Entry {
    const bill = bank.bill(billId);
    return take(bill.name, 'Bills', checkAmount(amount));
  },
  save(goalId: unknown, amount: unknown): Entry {
    const goal = bank.goal(goalId);
    const value = checkAmount(amount);
    return take(goal.name, 'Savings', value, state.goals.map((other) => (
      other.id === goal.id ? { ...other, saved: other.saved + value } : other)));
  },
  addGoal(name: unknown, target: unknown): Goal {
    const title = typeof name === 'string' ? name.trim().slice(0, 30) : '';
    if (!title) {
      throw new Error('A goal needs a name.');
    }
    if (typeof target !== 'number' || !Number.isInteger(target) || target < 1) {
      throw new Error('The target must be a whole number of naira, 1 or more.');
    }
    const goal = { id: `goal-${crypto.randomUUID().slice(0, 6)}`, name: title, target, saved: 0 };
    write({ ...state, goals: [...state.goals, goal] });
    return goal;
  },
  setFrozen: (frozen: boolean) => write({ ...state, frozen }),
  reset: () => write(sample()),
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
};

export const useBank = (): State => useSyncExternalStore(bank.subscribe, bank.get);

// Entries from `from` days ago up to `to` days ago.
export const between = (entries: Entry[], from: number, to = 0, now = Date.now()): Entry[] =>
  entries.filter(({ at }) => now - Date.parse(at) < from * DAY && now - Date.parse(at) >= to * DAY);

// What was spent in each category, largest first. Money moved into savings is not spending.
export function spending(entries: Entry[]): { category: Category; total: number }[] {
  return SPEND.map((category) => ({
    category, total: -entries.filter((entry) => entry.category === category).reduce((sum, { amount }) => sum + amount, 0),
  })).filter(({ total }) => total > 0).sort((a, b) => b.total - a.total);
}

export const total = (list: { total: number }[]): number => list.reduce((sum, item) => sum + item.total, 0);
