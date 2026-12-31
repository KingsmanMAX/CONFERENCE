import { useEffect, useState } from 'react';
import type { PointerEvent } from 'react';
import { Drift, Footprint, TrackArt } from '../art.tsx';
import { EVENT, SPEAKERS, TRACKS } from '../data.ts';
import { Info, Link, MotionButton, Next } from '../ui.tsx';
import crowd from '../images/crowd.webp';
import greenhouse from '../images/greenhouse.webp';

export const PROMPTS = [
  'Plan my day. I run a small factory.',
  'I need funding. What should I attend?',
  'Show me the awards.',
];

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
    <div className="countdown" role="timer" aria-label="Time until the conference">
      <img className="drifting" src={greenhouse} alt="" />
      {parts.map(([value, unit]) => <p key={unit}><strong>{String(value).padStart(2, '0')}</strong>{unit}</p>)}
    </div>
  );
}

// The photo in the letters moves against the photo behind them as the pointer moves.
function follow({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) {
  const { width, height, left, top } = currentTarget.getBoundingClientRect();
  currentTarget.style.setProperty('--px', String((clientX - left) / width - 0.5));
  currentTarget.style.setProperty('--py', String((clientY - top) / height - 0.5));
}

export function SpeakerCards() {
  return (
    <ul className="speaker-cards" tabIndex={0} aria-label="Speakers">
      {SPEAKERS.map(({ id, name, role }) => (
        <li key={id}>
          <Link to={`/speakers/${id}`}>
            <span aria-hidden="true">{name.split(' ').map((part) => part[0]).join('')}</span>
            <strong>{name}</strong>
            {role}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function TrackCards() {
  return (
    <ul className="track-cards wrap">
      {TRACKS.map(({ id, short, summary }) => (
        <li key={id} data-track={id}>
          <Link to={`/tracks/${id}`}>
            <span className="track-art"><TrackArt id={id} /></span>
            <strong>{short}</strong>
            <span>{summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Home({ ask }: { ask: (question: string) => void }) {
  return (
    <>
      <header className="hero" onPointerMove={follow}>
        <img className="hero-photo" src={crowd} alt="" />
        <Drift />
        <h1 tabIndex={-1} style={{ backgroundImage: `linear-gradient(rgb(214 240 225 / 0.74), rgb(214 240 225 / 0.74)), url(${crowd})` }}>
          <span>TableMark</span> <span>Conference</span>
        </h1>
        <div className="hero-foot wrap">
          <p><strong>Green, resilient and profitable</strong>Sustainable business for Nigeria's small companies.</p>
          <div className="buttons">
            <Link className="pill pill-green" to="/programme">View programme</Link>
            <MotionButton />
          </div>
        </div>
      </header>
      <dl className="facts">
        <div><dt>Date</dt><dd>{EVENT.date}</dd></div>
        <div><dt>Time</dt><dd>{EVENT.time}</dd></div>
        <div><dt>Venue</dt><dd>{EVENT.venue}</dd></div>
        <div><dt>Tracks</dt><dd>Three, side by side</dd></div>
      </dl>
      <section className="dark count">
        <div className="marquee" aria-hidden="true"><span>Begin your journey Begin your journey </span><span>Begin your journey Begin your journey </span></div>
        <Countdown />
      </section>
      <section className="ask" aria-labelledby="ask-title">
        <div className="wrap">
          <h2 id="ask-title">Ask the assistant
            <Info label="About the assistant">It answers with your own AI account, such as ChatGPT, Claude or Gemini. You choose the account and approve this site first. AI Connect by TensorPass makes the link.</Info>
          </h2>
          <ul>{PROMPTS.map((prompt) => <li key={prompt}><button type="button" onClick={() => ask(prompt)}>{prompt}</button></li>)}</ul>
        </div>
      </section>
      <section className="dark step">
        <div className="wrap">
          <div>
            <h2>Leave a better footprint</h2>
            <p>A half day for small and medium businesses to share what works in ESG.
              <Info label="What ESG means">ESG stands for environmental, social and governance. It is a way to look at how a business affects nature, treats people and is run.</Info>
            </p>
            <Link className="pill pill-light" to="/about">About the event</Link>
          </div>
          <Footprint />
        </div>
      </section>
      <section className="tracks"><h2>Three tracks</h2><TrackCards /></section>
      <section className="speakers"><h2>Speakers</h2><SpeakerCards /></section>
      <Next to="/about" name="About">What the day covers and who it is for</Next>
    </>
  );
}
