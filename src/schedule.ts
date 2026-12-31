// The visitor's schedule: a small store that the page and the assistant's tools share, so a session the assistant adds
// appears on the page at once. It is kept in this browser only.

import { useSyncExternalStore } from 'react';
import { SESSIONS, dayOf, roomName, sessionById } from './data.ts';
import type { Session } from './data.ts';

const STORAGE_KEY = 'fieldwork-schedule';

export const minutes = (time: string): number => {
  const [hours, mins] = time.split(':').map(Number);
  return hours * 60 + mins;
};

export const clashes = (a: Session, b: Session): boolean =>
  a.id !== b.id && a.day === b.day && minutes(a.start) < minutes(b.end) && minutes(b.start) < minutes(a.end);

function read(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string' && sessionById(id)) : [];
  } catch {
    return [];
  }
}

let picked: readonly string[] = read();
const listeners = new Set<() => void>();

function write(next: readonly string[]) {
  picked = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private windows can refuse storage. The schedule then lasts until the page closes.
  }
  listeners.forEach((listener) => listener());
}

export const schedule = {
  ids: () => picked,
  // In time order, whatever order they were added in.
  sessions: (): Session[] => SESSIONS.filter((session) => picked.includes(session.id)).sort(
    (a, b) => (a.day === b.day ? minutes(a.start) - minutes(b.start) : a.day === 'wed' ? -1 : 1),
  ),
  clashWith: (session: Session): Session | undefined =>
    schedule.sessions().find((other) => clashes(session, other)),
  // Adds a session only if its time is free. Returns the session in the way, if there is one.
  add(session: Session): Session | undefined {
    const clash = schedule.clashWith(session);
    if (!clash && !picked.includes(session.id)) {
      write([...picked, session.id]);
    }
    return clash;
  },
  remove: (id: string) => write(picked.filter((other) => other !== id)),
  // Puts `session` in place of everything it clashes with.
  swapIn: (session: Session) => write([
    ...picked.filter((id) => id !== session.id && !clashes(session, sessionById(id)!)), session.id,
  ]),
  clear: () => write([]),
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
};

export const useSchedule = () => useSyncExternalStore(schedule.subscribe, schedule.ids);

const stamp = (iso: string, time: string) => `${iso.replaceAll('-', '')}T${time.replace(':', '')}00`;
const escapeText = (text: string) => text.replace(/[\\;,]/g, (mark) => `\\${mark}`);

// An iCalendar file of the schedule, in Manchester time.
export function toCalendar(sessions: Session[]): string {
  const events = sessions.flatMap((session) => {
    const { iso } = dayOf(session.day);
    return [
      'BEGIN:VEVENT',
      `UID:${session.id}@fieldwork-2027.example`,
      `DTSTAMP:${stamp('2027-01-01', '00:00')}Z`,
      `DTSTART;TZID=Europe/London:${stamp(iso, session.start)}`,
      `DTEND;TZID=Europe/London:${stamp(iso, session.end)}`,
      `SUMMARY:${escapeText(session.title)}`,
      `LOCATION:${escapeText(roomName(session.room))}`,
      'END:VEVENT',
    ];
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fieldwork//Demo//EN', ...events, 'END:VCALENDAR', ''].join('\r\n');
}
