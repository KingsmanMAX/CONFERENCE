import { useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { ToolCall } from '@tensorpass/aiconnect';
import { AiChatPopup } from '@tensorpass/aiconnect-react';
import type { AiModuleHandle, ChatTurn } from '@tensorpass/aiconnect-react';
import { BREAKS, DAYS, ROOMS, SESSIONS, TOPICS, dayOf, roomName, sessionById } from './data.ts';
import type { DayId, Session, Topic } from './data.ts';
import { clashes, minutes, schedule, toCalendar, useSchedule } from './schedule.ts';
import { APPROVAL, SYSTEM, TOOL_LABELS, conferenceTools } from './tools.ts';

const PROMPTS = [
  'Plan both days for me. I care about AI and research.',
  'Which workshops suit a beginner?',
  'I can only come on Thursday morning. What should I see?',
];

const DAY_START = minutes('09:30');
const SLOT = 15;
const row = (time: string) => (minutes(time) - DAY_START) / SLOT + 2;
const span = (item: { start: string; end: string }): CSSProperties => ({ gridRow: `${row(item.start)} / ${row(item.end)}` });

function Info({ label, children }: { label: string; children: string }) {
  const id = useId();
  return (
    <span className="info">
      <button type="button" popoverTarget={id} aria-label={label}>i</button>
      <span id={id} popover="auto" className="info-text">{children}</span>
    </span>
  );
}

function SessionBlock({ session, dimmed }: { session: Session; dimmed: boolean }) {
  const ids = useSchedule();
  const picked = ids.includes(session.id);
  const clash = picked ? undefined : schedule.sessions().find((other) => clashes(session, other));
  const long = minutes(session.end) - minutes(session.start) >= 60;
  return (
    <button
      type="button"
      className="session"
      data-room={session.room}
      data-dimmed={dimmed || undefined}
      aria-pressed={picked}
      style={span(session)}
      onClick={() => (picked ? schedule.remove(session.id) : schedule.swapIn(session))}
    >
      <span className="session-title">{session.title}</span>
      <span className="session-meta">
        <span className="session-time">{session.start} to {session.end}, {roomName(session.room)}. </span>
        {session.speaker}
      </span>
      <span className="session-summary" data-long={long || undefined}>{session.summary}</span>
      {clash ? <span className="session-clash">Replaces {clash.title}</span> : null}
    </button>
  );
}

function Programme() {
  const [day, setDay] = useState<DayId>('wed');
  const [topic, setTopic] = useState<Topic | null>(null);
  const sessions = SESSIONS.filter((session) => session.day === day)
    .sort((a, b) => minutes(a.start) - minutes(b.start));
  const starts = [...new Set([...sessions, ...BREAKS].map(({ start }) => start))].sort();
  return (
    <section className="programme" aria-labelledby="programme-title">
      <div className="programme-head">
        <h2 id="programme-title">Programme</h2>
        <div className="days" role="group" aria-label="Day">
          {DAYS.map(({ id, name, date }) => (
            <button key={id} type="button" aria-pressed={day === id} onClick={() => setDay(id)}>
              {name} <span>{date}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="topics" role="group" aria-label="Topic">
        {TOPICS.map((name) => (
          <button key={name} type="button" aria-pressed={topic === name}
            onClick={() => setTopic(topic === name ? null : name)}>{name}</button>
        ))}
      </div>
      <div className="grid">
        {ROOMS.map(({ id, name }, index) => (
          <h3 key={id} data-room={id} style={{ gridColumn: index + 2 }}>{name}</h3>
        ))}
        {starts.map((start) => (
          <span key={start} className="tick" style={{ gridRow: row(start) }}>{start}</span>
        ))}
        {BREAKS.map((pause) => (
          <p key={pause.name} className="break" style={span(pause)}>{pause.name}</p>
        ))}
        {sessions.map((session) => (
          <SessionBlock key={session.id} session={session} dimmed={topic !== null && session.topic !== topic} />
        ))}
      </div>
    </section>
  );
}

function download(sessions: Session[]) {
  const url = URL.createObjectURL(new Blob([toCalendar(sessions)], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'fieldwork-2027.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Badge() {
  useSchedule();
  const sessions = schedule.sessions();
  return (
    <aside className="badge" aria-labelledby="badge-title">
      <span className="badge-slot" aria-hidden="true" />
      <h2 id="badge-title">My schedule</h2>
      <div aria-live="polite">
        {sessions.length === 0 ? (
          <p className="badge-empty">Pick a session from the programme, or ask the assistant to plan your days.</p>
        ) : DAYS.map(({ id, name }) => {
          const mine = sessions.filter((session) => session.day === id);
          return mine.length === 0 ? null : (
            <section key={id}>
              <h3>{name}</h3>
              <ul>
                {mine.map((session) => (
                  <li key={session.id} data-room={session.room}>
                    <span className="badge-time">{session.start}</span>
                    <span>{session.title}<small>{roomName(session.room)}</small></span>
                    <button type="button" aria-label={`Remove ${session.title}`}
                      onClick={() => schedule.remove(session.id)}>×</button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {sessions.length > 0 ? (
        <button type="button" className="badge-save" onClick={() => download(sessions)}>Save to calendar</button>
      ) : null}
    </aside>
  );
}

function SessionCards({ sessions }: { sessions: Session[] }) {
  return (
    <ul className="cards">
      {sessions.map((session) => (
        <li key={session.id} data-room={session.room}>
          <strong>{session.title}</strong>
          <span>{dayOf(session.day).name}, {session.start} to {session.end}, {roomName(session.room)}</span>
        </li>
      ))}
    </ul>
  );
}

// The sessions an answer put on the schedule, drawn under it. Read from the tool's result, not from the model's words.
function addedSessions(turn: ChatTurn) {
  const titles = turn.tools.flatMap(({ call, result }) => {
    if (!result || (call.name !== 'add_sessions' && call.name !== 'swap_session')) {
      return [];
    }
    try {
      const { added } = JSON.parse(result) as { added?: string | string[] };
      return added ?? [];
    } catch {
      return [];
    }
  });
  const sessions = SESSIONS.filter(({ title }) => titles.includes(title));
  return sessions.length > 0 ? <SessionCards sessions={sessions} /> : null;
}

// What a swap or a removal will do, on the card that asks the visitor to confirm it.
function changeDetails(call: ToolCall) {
  const session = sessionById(String(call.arguments.id));
  if (!session) {
    return undefined;
  }
  if (call.name === 'remove_session') {
    return <><p>Remove</p><SessionCards sessions={[session]} /></>;
  }
  const leaving = schedule.sessions().filter((other) => clashes(session, other));
  return (
    <>
      <p>Add</p><SessionCards sessions={[session]} />
      {leaving.length > 0 ? <><p>Remove</p><SessionCards sessions={leaving} /></> : null}
    </>
  );
}

export function App() {
  const chat = useRef<AiModuleHandle>(null);
  const [open, setOpen] = useState(false);
  const ask = (question: string) => {
    setOpen(true);
    chat.current?.ask(question);
  };
  return (
    <>
      <header className="hero">
        <div>
          <h1>Fieldwork</h1>
          <p className="hero-when">12 and 13 May 2027, Manchester</p>
          <p className="hero-what">Two days for people who design tools for demanding jobs.</p>
        </div>
        <div className="ask">
          <h2>
            Ask the assistant
            <Info label="About the assistant">
              It answers with your own AI account, such as ChatGPT, Claude or Gemini. You choose the account and approve this site first. AI Connect by TensorPass makes the link.
            </Info>
          </h2>
          <ul>
            {PROMPTS.map((prompt) => (
              <li key={prompt}><button type="button" onClick={() => ask(prompt)}>{prompt}</button></li>
            ))}
          </ul>
        </div>
      </header>
      <main>
        <Programme />
        <Badge />
      </main>
      <footer>
        <p>Fieldwork is a made up event. Its speakers and sessions are invented for this demo.</p>
        <p>Built with <a href="https://github.com/tensorpass/aiconnect">AI Connect</a>.</p>
      </footer>
      <AiChatPopup
        ref={chat}
        open={open}
        onOpenChange={setOpen}
        title="Programme assistant"
        intro="Tell me what you care about and I will plan your two days."
        placeholder="Ask about the programme"
        launcherLabel="Ask"
        system={SYSTEM}
        tools={conferenceTools}
        toolLabels={TOOL_LABELS}
        approval={APPROVAL}
        approvalDetails={changeDetails}
        renderToolResults={addedSessions}
        suggestions={PROMPTS}
        credit
      />
    </>
  );
}
