import { useEffect, useId, useRef, useState } from 'react';
import type { ToolCall } from '@tensorpass/aiconnect';
import { AiChatPopup } from '@tensorpass/aiconnect-react';
import type { AiModuleHandle, ChatTurn } from '@tensorpass/aiconnect-react';
import { AUDIENCE, EVENT, PILLARS, SESSIONS, SPEAKERS, TRACKS, sessionById, trackName } from './data.ts';
import type { Session } from './data.ts';
import { Programme } from './Programme.tsx';
import { clashes, schedule } from './schedule.ts';
import { APPROVAL, SYSTEM, TOOL_LABELS, conferenceTools } from './tools.ts';
import factory from './images/factory.webp';
import footprint from './images/footprint.webp';
import friends from './images/friends.webp';
import greenhouse from './images/greenhouse.webp';
import harbour from './images/harbour.webp';
import crowd from './images/crowd.webp';

const PROMPTS = [
  'Plan my day. I run a small factory.',
  'I need funding. What should I attend?',
  'I am new to ESG. Where do I start?',
];
const NAV = [['Tracks', 'tracks'], ['Programme', 'programme'], ['Speakers', 'speakers'], ['Attend', 'attend']];
const TRACK_IMAGES = { climate: factory, finance: greenhouse, circular: friends };

function Info({ label, children }: { label: string; children: string }) {
  const id = useId();
  return (
    <span className="info">
      <button type="button" popoverTarget={id} aria-label={label}>i</button>
      <span id={id} popover="auto" className="info-text">{children}</span>
    </span>
  );
}

function Countdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.floor((Date.parse(EVENT.opens) - now) / 1000));
  const parts: [number, string][] = [
    [Math.floor(left / 86400), 'Days'], [Math.floor(left / 3600) % 24, 'Hours'],
    [Math.floor(left / 60) % 60, 'Minutes'], [left % 60, 'Seconds'],
  ];
  return (
    <div className="countdown" role="timer" aria-label="Time until the conference" style={{ backgroundImage: `url(${greenhouse})` }}>
      {parts.map(([value, unit]) => (
        <p key={unit}><strong>{String(value).padStart(2, '0')}</strong>{unit}</p>
      ))}
    </div>
  );
}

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

export function App() {
  const chat = useRef<AiModuleHandle>(null);
  const [open, setOpen] = useState(false);
  const ask = (question: string) => {
    setOpen(true);
    chat.current?.ask(question);
  };
  const plan = () => setOpen(true);
  return (
    <>
      <header className="hero" id="home">
        <nav className="nav" aria-label="Main">
          <a className="brand" href="#home">TableMark</a>
          <div className="nav-links">
            {NAV.map(([name, id]) => <a key={id} href={`#${id}`}>{name}</a>)}
          </div>
          <button type="button" className="pill pill-light" onClick={plan}>Plan my day</button>
        </nav>
        <h1 style={{ backgroundImage: `linear-gradient(rgb(214 240 225 / 0.72), rgb(214 240 225 / 0.72)), url(${crowd})` }}>
          <span>TableMark</span> <span>Conference</span>
        </h1>
        <div className="hero-foot wrap">
          <p>
            <strong>Green, resilient and profitable</strong>
            Sustainable business for Nigeria's small companies.
          </p>
          <a className="pill pill-green" href="#programme">View programme</a>
        </div>
      </header>

      <main>
        <dl className="facts">
          <div><dt>Date</dt><dd>{EVENT.date}</dd></div>
          <div><dt>Time</dt><dd>{EVENT.time}</dd></div>
          <div><dt>Venue</dt><dd>{EVENT.venue}</dd></div>
          <div><dt>Tracks</dt><dd>Three, side by side</dd></div>
        </dl>

        <section className="dark count">
          <Countdown />
        </section>

        <section className="ask" aria-labelledby="ask-title">
          <div className="wrap">
            <h2 id="ask-title">
              Ask the assistant
              <Info label="About the assistant">
                It answers with your own AI account, such as ChatGPT, Claude or Gemini. You choose the account and approve this site first. AI Connect by TensorPass makes the link.
              </Info>
            </h2>
            <ul>
              {PROMPTS.map((prompt) => <li key={prompt}><button type="button" onClick={() => ask(prompt)}>{prompt}</button></li>)}
            </ul>
          </div>
        </section>

        <section className="dark split">
          <div className="split-text">
            <h2><small>About</small> The conference</h2>
            <p>
              A half day for small and medium businesses to share what works in ESG.
              <Info label="What ESG means">ESG stands for environmental, social and governance. It is a way to look at how a business affects nature, treats people and is run.</Info>
            </p>
            <p>Experts, business owners and funders show how to bring ESG into everyday work.</p>
            <p>Talks cover the energy transition, net-zero and business models that last.
              <Info label="What net-zero means">Net-zero means adding no more greenhouse gas to the air than you take out.</Info>
            </p>
          </div>
          <img src={footprint} alt="A footprint made of green leaves" loading="lazy" />
        </section>

        <section id="speakers" className="speakers">
          <h2>Featured speakers</h2>
          <ul tabIndex={0} aria-label="Featured speakers">
            {SPEAKERS.map(({ name, role }) => (
              <li key={name}>
                <span aria-hidden="true">{name.split(' ').map((part) => part[0]).join('')}</span>
                <strong>{name}</strong>
                {role}
              </li>
            ))}
          </ul>
        </section>

        <section className="who">
          <div className="wrap">
            <h2><small>Who</small> Will be there?</h2>
            <ul className="table">{AUDIENCE.map((name) => <li key={name}>{name}</li>)}</ul>
          </div>
        </section>

        <section id="attend" className="dark split">
          <div className="split-text">
            <h2><small>Why</small> Attend?</h2>
            <ul>
              <li>Hear practical ways to bring ESG into your business.</li>
              <li>Meet people solving the same problems.</li>
              <li>Learn how lenders judge a green project.</li>
              <li>Find funding and training you can apply for.</li>
              <li>Leave with one action to start on Monday.</li>
            </ul>
          </div>
          <div className="split-pair">
            <img src={harbour} alt="Cranes and boats at a working harbour" loading="lazy" />
            <img src={crowd} alt="A conference audience cheering with raised hands" loading="lazy" />
          </div>
        </section>

        <section id="tracks" className="dark tracks">
          <h2>Agenda highlights</h2>
          <ul className="wrap">
            {TRACKS.map(({ id, name, summary }) => (
              <li key={id}>
                <img src={TRACK_IMAGES[id]} alt="" loading="lazy" />
                <h3>{name}</h3>
                <p>{summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <Programme onPlan={plan} />

        <section className="focus">
          <div className="wrap">
            <h2><small>ESG</small> Areas of focus</h2>
            {PILLARS.map(({ id, summary, areas }) => (
              <div key={id}>
                <h3>{id}</h3>
                <p>{summary}</p>
                <ul className="table">{areas.map((name) => <li key={name}>{name}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <p><strong>This is a demo.</strong> The event, speakers and sessions are invented. It is not linked to any organisation's conference.</p>
          <p>Built with <a href="https://github.com/tensorpass/aiconnect">AI Connect</a>. <a href="https://github.com/KingsmanMAX/CONFERENCE">View the code</a></p>
        </div>
      </footer>

      <AiChatPopup
        ref={chat}
        open={open}
        onOpenChange={setOpen}
        title="Programme assistant"
        intro="Tell me about your business and I will plan your day."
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
