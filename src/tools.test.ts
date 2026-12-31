import { beforeEach, describe, expect, it } from 'vitest';
import { bank, between, spending, total } from './bank.ts';
import { APPROVAL, ASKS, bankTools } from './tools.ts';

const call = async (name: string, args = {}) => JSON.parse(await bankTools.callTool(name, args) as string);
beforeEach(() => bank.reset());

describe('money', () => {
  it('leaves the balance and arrives in the list', async () => {
    const { balance, receipt } = await call('send_money', { to: 'bola', amount: 5000 });
    expect(balance).toBe(120000);
    expect(receipt).toMatchObject({ name: 'Bola Adewumi', amount: -5000, category: 'People' });
    expect(bank.get().entries[0].id).toBe(receipt.id);
  });
  it.each([0, -50, 1.5, 125001, '500', Number.NaN])('refuses the amount %s and changes nothing', async (amount) => {
    const before = bank.get();
    await expect(call('send_money', { to: 'bola', amount })).rejects.toThrow();
    await expect(call('save_to_goal', { goal: 'phone', amount })).rejects.toThrow();
    await expect(call('pay_bill', { bill: 'power', amount })).rejects.toThrow();
    expect(bank.get()).toBe(before);
  });
  it('refuses a person who is not saved', async () => {
    await expect(call('send_money', { to: 'stranger', amount: 10 })).rejects.toThrow('bola');
  });
  it('moves savings without losing any', async () => {
    const saved = bank.goal('phone').saved;
    const { goal, balance } = await call('save_to_goal', { goal: 'phone', amount: 10000 });
    expect(goal.saved - saved).toBe(10000);
    expect(balance).toBe(115000);
  });
  it('does not count savings as spending', async () => {
    const before = (await call('get_spending')).total;
    await call('save_to_goal', { goal: 'phone', amount: 10000 });
    expect((await call('get_spending')).total).toBe(before);
  });
});

describe('spending', () => {
  it('adds up to its payments', async () => {
    const result = await call('get_spending', { last_days: 30 });
    expect(result.total).toBe(result.payments.reduce((sum: number, { amount }: { amount: number }) => sum + amount, 0));
    expect(result.total).toBe(total(spending(between(bank.get().entries, 30))));
    expect(result.total_before).toBeGreaterThan(0);
  });
});

describe('approval', () => {
  it('asks before every tool that moves money or unfreezes', async () => {
    const tools = await bankTools.listTools();
    const free = tools.filter(({ name }) => !ASKS.includes(name)).map(({ name }) => name);
    const args = { to: 'bola', bill: 'power', goal: 'phone', name: 'Trip', target: 100, amount: 100, about: 'fees', path: '/' };
    for (const name of free.filter((tool) => tool !== 'open_page')) {
      const { balance } = bank.get();
      await call(name, args);
      expect(bank.get().balance, name).toBe(balance);
    }
    expect(free).not.toContain('unfreeze_card');
    expect(APPROVAL.rules).toHaveLength(4);
  });
  it('freezes and unfreezes', async () => {
    expect((await call('freeze_card')).card).toBe('frozen');
    expect(bank.get().frozen).toBe(true);
    await call('unfreeze_card');
    expect(bank.get().frozen).toBe(false);
  });
});
