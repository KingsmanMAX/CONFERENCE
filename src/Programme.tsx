import { useState } from 'react';
import type { CSSProperties } from 'react';
import { BREAKS, PILLARS, SESSIONS, TRACKS, trackName } from './data.ts';
import type { Pillar, Session } from './data.ts';
import { minutes, schedule, toCalendar, useSchedule } from './schedule.ts';
import { AddButton, Link } from './ui.tsx';

const row = (time: string) => (minutes(time) - minutes('08:30')) / 15 + 2;
const span = (item: { start: string; end: string }): CSSProperties => ({ gridRow: `${row(item.start)} / ${row(item.end)}` });

function SessionBlock({ session, dimmed }: { session: Session; dimmed: boolean }) {
  const picked = useSchedule().includes(session.id);
  return (
    <article className="session" data-track={session.track} data-dimmed={dimmed || undefined}
      data-picked={picked || undefined} style={span(session)}>
      <h3><Link to={`/sessions/${session.id}`}>{session.title}</Link></h3>
      <p className="session-when">{session.start} to {session.end}, {trackName(session.track)}</p>
      <p>{session.speaker}</p>
      <AddButton session={session} />
    </article>
  );
}

export function download(sessions: Session[]) {
  const url = URL.createObjectURL(new Blob([toCalendar(sessions)], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tablemark-conference.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ScheduleList() {
  useSchedule();
  const sessions = schedule.sessions();
  return (
    <div aria-live="polite">
      {sessions.length === 0 ? <p>Pick sessions from the programme, or let the assistant plan your day.</p> : (
        <ul>
          {sessions.map((session) => (
            <li key={session.id}>
              <span className="mine-time">{session.start}</span>
              <span><Link to={`/sessions/${session.id}`}>{session.title}</Link><small>{trackName(session.track)}</small></span>
              <button type="button" aria-label={`Remove ${session.title}`} onClick={() => schedule.remove(session.id)}>×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Programme({ onPlan }: { onPlan: () => void }) {
  const [pillar, setPillar] = useState<Pillar | null>(null);
  const count = useSchedule().length;
  const starts = [...new Set([...SESSIONS, ...BREAKS].map(({ start }) => start))].sort();
  return (
    <section className="programme" aria-label="Sessions">
      <div className="wrap">
        <div className="filters" role="group" aria-label="Focus area">
          {PILLARS.map(({ id }) => (
            <button key={id} type="button" aria-pressed={pillar === id}
              onClick={() => setPillar(pillar === id ? null : id)}>{id}</button>
          ))}
        </div>
        <div className="programme-body">
          <div className="grid">
            {TRACKS.map(({ id, short }, index) => (
              <h2 key={id} style={{ gridColumn: index + 2 }}><Link to={`/tracks/${id}`}>{short}</Link></h2>
            ))}
            {starts.map((start) => <span key={start} className="tick" style={{ gridRow: row(start) }}>{start}</span>)}
            {BREAKS.map((pause) => <p key={pause.name} className="break" style={span(pause)}>{pause.name}</p>)}
            {SESSIONS.map((session) => (
              <SessionBlock key={session.id} session={session} dimmed={pillar !== null && session.pillar !== pillar} />
            ))}
          </div>
          <aside className="mine" aria-labelledby="mine-title">
            <h2 id="mine-title">My schedule</h2>
            <ScheduleList />
            {count > 0
              ? <Link className="pill pill-light" to="/pass">See my pass</Link>
              : <button type="button" className="pill pill-light" onClick={onPlan}>Plan my day</button>}
          </aside>
        </div>
      </div>
    </section>
  );
}
