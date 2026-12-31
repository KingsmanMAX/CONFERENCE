import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { ToolCall } from '@tensorpass/aiconnect';
import { AiChatPopup } from '@tensorpass/aiconnect-react';
import type { AiModuleHandle, ChatTurn } from '@tensorpass/aiconnect-react';
import { SESSIONS, TRACKS, sessionById, speakerById, trackName } from './data.ts';
import type { Session } from './data.ts';
import { Home, PROMPTS } from './pages/Home.tsx';
import { About, Awards, NotFound, Pass, ProgrammePage, Resources, SessionPage, SpeakerPage, Speakers, Track, Tracks } from './pages/Pages.tsx';
import { usePath } from './router.ts';
import { PAGES } from './routes.ts';
import { clashes, schedule, useSchedule } from './schedule.ts';
import { APPROVAL, SYSTEM, TOOL_LABELS, conferenceTools } from './tools.ts';
import { Link, MotionButton } from './ui.tsx';

const NAV = [['About', '/about'], ['Tracks', '/tracks'], ['Programme', '/programme'], ['Speakers', '/speakers'], ['Awards', '/awards'], ['Resources', '/resources']];

function SessionCards({ sessions }: { sessions: Session[] }) {
  return (
    <ul className="cards">
      {sessions.map((session) => (
        <li key={session.id} data-track={session.track}>
          <strong>{session.title}</strong>
          <span>{session.start} to {session.end}, {trackName(session.track)}</span>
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
      return (JSON.parse(result) as { added?: string | string[] }).added ?? [];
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

function pageAt(path: string, ask: (question: string) => void, plan: () => void): ReactNode {
  const [, section, id] = path.split('/');
  switch (path) {
    case '/': return <Home ask={ask} />;
    case '/about': return <About />;
    case '/tracks': return <Tracks />;
    case '/programme': return <ProgrammePage plan={plan} />;
    case '/speakers': return <Speakers />;
    case '/awards': return <Awards />;
    case '/resources': return <Resources ask={ask} />;
    case '/pass': return <Pass plan={plan} />;
  }
  const track = section === 'tracks' && TRACKS.find((item) => item.id === id);
  const session = section === 'sessions' && sessionById(id);
  const speaker = section === 'speakers' && speakerById(id);
  if (PAGES.some((page) => page.path === path)) {
    if (track) return <Track id={track.id} ask={ask} />;
    if (session) return <SessionPage session={session} />;
    if (speaker) return <SpeakerPage speaker={speaker} />;
  }
  return <NotFound />;
}

function Nav({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const count = useSchedule().length;
  useEffect(() => setOpen(false), [path]);
  return (
    <nav className="nav" aria-label="Main" data-open={open || undefined}>
      <Link className="brand" to="/">TableMark</Link>
      <button type="button" className="menu" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <div className="nav-links" id="nav-links">
        {NAV.map(([name, to]) => (
          <Link key={to} to={to} aria-current={path === to ? 'page' : path.startsWith(`${to}/`) ? 'true' : undefined}>{name}</Link>
        ))}
      </div>
      <Link className="pill pill-light" to="/pass">My pass{count > 0 ? <span className="count-dot">{count}<span className="hidden"> sessions</span></span> : null}</Link>
    </nav>
  );
}

export function App() {
  const chat = useRef<AiModuleHandle>(null);
  const main = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const path = usePath();
  const lastPath = useRef(path);
  const ask = (question: string) => {
    setOpen(true);
    chat.current?.ask(question);
  };
  useEffect(() => {
    const page = PAGES.find((item) => item.path === path);
    document.title = path === '/' ? 'TableMark Conference' : `${page?.title ?? 'Page not found'} | TableMark Conference`;
    // A screen reader starts at the new page's title. The chat keeps the focus while the visitor is in it.
    if (lastPath.current !== path && !document.activeElement?.closest('[class*="aic-"]')) {
      main.current?.querySelector('h1')?.focus({ preventScroll: true });
    }
    lastPath.current = path;
  }, [path]);
  return (
    <>
      <Nav path={path} />
      <main ref={main} key={path}>{pageAt(path, ask, () => setOpen(true))}</main>
      <footer>
        <div className="wrap">
          <div>
            <p className="brand">TableMark</p>
            <p><strong>This is a demo.</strong> The event, speakers and sessions are invented. It is not linked to any organisation's conference.</p>
          </div>
          <ul>{[...NAV, ['My pass', '/pass']].map(([name, to]) => <li key={to}><Link to={to}>{name}</Link></li>)}</ul>
          <div>
            <p>Built with <a href="https://github.com/tensorpass/aiconnect">AI Connect</a></p>
            <p><a href="https://github.com/KingsmanMAX/CONFERENCE">View the code</a></p>
            <MotionButton />
          </div>
        </div>
      </footer>
      <AiChatPopup
        ref={chat}
        open={open}
        onOpenChange={setOpen}
        title="Programme assistant"
        intro="Tell me about your business and I will plan your day."
        placeholder="Ask about the event"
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
