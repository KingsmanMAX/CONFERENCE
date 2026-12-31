import { beforeEach, describe, expect, it } from 'vitest';
import { BREAKS, SESSIONS, speakerNamed } from './data.ts';
import { clashes, minutes, schedule, toCalendar } from './schedule.ts';
import { PAGES } from './routes.ts';
import { conferenceTools } from './tools.ts';

const call = async (name: string, args = {}) => JSON.parse(await conferenceTools.callTool(name, args) as string);
const ids = (result: { sessions: { id: string }[] }) => result.sessions.map(({ id }) => id);

beforeEach(() => schedule.clear());

describe('programme', () => {
  it('has unique ids and never double books a track or a speaker', () => {
    expect(new Set(SESSIONS.map(({ id }) => id)).size).toBe(SESSIONS.length);
    for (const a of SESSIONS) {
      for (const b of SESSIONS) {
        if (clashes(a, b)) {
          expect(a.track, `${a.id} and ${b.id}`).not.toBe(b.track);
          expect(a.speaker, `${a.id} and ${b.id}`).not.toBe(b.speaker);
          expect(a.track).not.toBe('plenary');
        }
      }
    }
  });
  it('has a page for every session and speaker', () => {
    expect(new Set(PAGES.map(({ path }) => path)).size).toBe(PAGES.length);
    for (const session of SESSIONS) {
      expect(PAGES.some(({ path }) => path === `/sessions/${session.id}`)).toBe(true);
      expect(session.learn).toHaveLength(3);
      expect(session.speaker === 'All speakers' || speakerNamed(session.speaker)).toBeTruthy();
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
  it('filters by track and time', async () => {
    expect(ids(await call('search_sessions', { track: 'climate', ends_by: '12:00' }))).toEqual(['energy-bill', 'carbon-count']);
  });
  it('adds what fits and names the clash', async () => {
    expect(await call('add_sessions', { ids: ['carbon-count', 'deal-room'] })).toEqual({
      added: ['Count your carbon'], not_added: [{ title: 'Deal Room', clashes_with: 'Count your carbon' }],
    });
    expect(schedule.ids()).toEqual(['carbon-count']);
  });
  it('refuses to open a page that is not on the site', async () => {
    await expect(call('open_page', { path: 'https://example.com' })).rejects.toThrow('no page');
  });
  it('changes nothing when one id is wrong', async () => {
    await expect(call('add_sessions', { ids: ['opening', 'nope'] })).rejects.toThrow('nope');
    expect(schedule.ids()).toEqual([]);
  });
  it('swaps out every session in the way', async () => {
    await call('add_sessions', { ids: ['carbon-count', 'flood-ready'] });
    expect((await call('swap_session', { id: 'deal-room' })).removed).toEqual(['Count your carbon', 'Ready for floods and heat']);
    expect(schedule.ids()).toEqual(['deal-room']);
  });
  it('leaves out sessions that clash when asked for free ones', async () => {
    await call('add_sessions', { ids: ['deal-room'] });
    expect(ids(await call('search_sessions', { only_free: true }))).not.toContain('fair-supply');
  });
});

it('writes one calendar event per session', () => {
  const file = toCalendar(SESSIONS.slice(0, 2));
  expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  expect(file).toContain('DTSTART;TZID=Africa/Lagos:20271118T090000');
});
