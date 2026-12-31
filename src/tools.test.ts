import { beforeEach, describe, expect, it } from 'vitest';
import { BREAKS, SESSIONS } from './data.ts';
import { clashes, minutes, schedule, toCalendar } from './schedule.ts';
import { conferenceTools } from './tools.ts';

const call = async (name: string, args = {}) => JSON.parse(await conferenceTools.callTool(name, args) as string);

beforeEach(() => schedule.clear());

describe('programme', () => {
  it('has unique ids and never double books a room or a speaker', () => {
    expect(new Set(SESSIONS.map(({ id }) => id)).size).toBe(SESSIONS.length);
    for (const a of SESSIONS) {
      for (const b of SESSIONS) {
        if (clashes(a, b)) {
          expect(a.room, `${a.id} and ${b.id}`).not.toBe(b.room);
          expect(a.speaker, `${a.id} and ${b.id}`).not.toBe(b.speaker);
        }
      }
    }
  });
  it('keeps breaks free', () => {
    for (const session of SESSIONS) {
      for (const pause of BREAKS) {
        expect(minutes(session.start) < minutes(pause.end) && minutes(pause.start) < minutes(session.end)).toBe(false);
      }
    }
  });
});

describe('tools', () => {
  it('filters by topic and time', async () => {
    const { sessions } = await call('search_sessions', { topic: 'AI', day: 'thu', ends_by: '12:30' });
    expect(sessions.map(({ id }: { id: string }) => id)).toEqual(['explain-model']);
  });
  it('adds what fits and names the clash', async () => {
    const result = await call('add_sessions', { ids: ['dense-tables', 'screen-reader-lab'] });
    expect(result).toEqual({
      added: ['Tables people can read'],
      not_added: [{ title: 'Screen reader lab', clashes_with: 'Tables people can read' }],
    });
    expect(schedule.ids()).toEqual(['dense-tables']);
  });
  it('changes nothing when one id is wrong', async () => {
    await expect(call('add_sessions', { ids: ['dense-tables', 'nope'] })).rejects.toThrow('nope');
    expect(schedule.ids()).toEqual([]);
  });
  it('swaps out every session in the way', async () => {
    await call('add_sessions', { ids: ['dense-tables', 'ai-handover'] });
    const result = await call('swap_session', { id: 'screen-reader-lab' });
    expect(result.removed).toEqual(['Tables people can read', 'When AI hands back control']);
    expect(schedule.ids()).toEqual(['screen-reader-lab']);
  });
  it('leaves out sessions that clash when asked for free ones', async () => {
    await call('add_sessions', { ids: ['maps'] });
    const { sessions } = await call('search_sessions', { day: 'wed', starts_from: '13:30', only_free: true });
    expect(sessions.map(({ id }: { id: string }) => id)).not.toContain('prompt-ux');
  });
});

it('writes one calendar event per session', () => {
  const file = toCalendar(SESSIONS.slice(0, 2));
  expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  expect(file).toContain('DTSTART;TZID=Europe/London:20270512T093000');
});
