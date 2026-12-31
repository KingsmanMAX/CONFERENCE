import type { CSSProperties } from 'react';
import { useState } from 'react';
import { BREAKS, PILLARS, SESSIONS, TRACKS, trackName } from './data.ts';
import type { Pillar, Session } from './data.ts';
import { clashes, minutes, schedule, toCalendar, useSchedule } from './schedule.ts';

const row = (time: string) => (minutes(time) - minutes('08:30')) / 15 + 2;
const span = (item: { start: string; end: string }): CSSProperties => ({ gridRow: `${row(item.start)} / ${row(item.end)}` });

function SessionBlock({ session, dimmed }: { session: Session; dimmed: boolean }) {
  const picked = useSchedule().includes(session.id);
  const inTheWay = picked ? [] : schedule.sessions().filter((other) => clashes(session, other));
  return (
    <button type="button" className="session" data-track={session.track} data-dimmed={dimmed || undefined}
      aria-pressed={picked} style={span(session)}
      onClick={() => (picked ? schedule.remove(session.id) : schedule.swapIn(session))}>
      <strong>{session.title}</strong>
      <span className="session-when">{session.start} to {session.end}, {trackName(session.track)}</span>
      <span>{session.speaker}</span>
      <span className="session-summary">{session.summary}</span>
      {inTheWay.length > 0 ? <em>Replaces {inTheWay.map(({ title }) => title).join(' and ')}</em> : null}
    </button>
  );
}

function download(sessions: Session[]) {
  const url = URL.createObjectURL(new Blob([toCalendar(sessions)], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tablemark-conference.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function MySchedule({ onPlan }: { onPlan: () => void }) {
  useSchedule();
  const sessions = schedule.sessions();
  return (
    <aside className="mine" aria-labelledby="mine-title">
      <h3 id="mine-title">My schedule</h3>
      <div aria-live="polite">
        {sessions.length === 0 ? <p>Pick sessions from the programme, or let the assistant plan your day.</p> : (
          <ul>
            {sessions.map((session) => (
              <li key={session.id}>
                <span className="mine-time">{session.start}</span>
                <span>{session.title}<small>{trackName(session.track)}</small></span>
                <button type="button" aria-label={`Remove ${session.title}`} onClick={() => schedule.remove(session.id)}>×</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {sessions.length > 0
        ? <button type="button" className="pill pill-light" onClick={() => download(sessions)}>Save to calendar</button>
        : <button type="button" className="pill pill-light" onClick={onPlan}>Plan my day</button>}
    </aside>
  );
}

export function Programme({ onPlan }: { onPlan: () => void }) {
  const [pillar, setPillar] = useState<Pillar | null>(null);
  const starts = [...new Set([...SESSIONS, ...BREAKS].map(({ start }) => start))].sort();
  return (
    <section id="programme" className="programme">
      <div className="wrap">
        <div className="programme-head">
          <h2>Programme</h2>
          <div className="filters" role="group" aria-label="Focus area">
            {PILLARS.map(({ id }) => (
              <button key={id} type="button" aria-pressed={pillar === id}
                onClick={() => setPillar(pillar === id ? null : id)}>{id}</button>
            ))}
          </div>
        </div>
        <div className="programme-body">
          <div className="grid">
            {TRACKS.map(({ id, short }, index) => <h3 key={id} style={{ gridColumn: index + 2 }}>{short}</h3>)}
            {starts.map((start) => <span key={start} className="tick" style={{ gridRow: row(start) }}>{start}</span>)}
            {BREAKS.map((pause) => <p key={pause.name} className="break" style={span(pause)}>{pause.name}</p>)}
            {SESSIONS.map((session) => (
              <SessionBlock key={session.id} session={session} dimmed={pillar !== null && session.pillar !== pillar} />
            ))}
          </div>
          <MySchedule onPlan={onPlan} />
        </div>
      </div>
    </section>
  );
}
