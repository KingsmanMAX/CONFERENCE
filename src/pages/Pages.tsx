import { useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { BookArt, ClockArt, Drift, Footprint, MicArt, TrackArt, TrophyArt } from '../art.tsx';
import { AUDIENCE, AWARDS, AWARD_STEPS, CHECK, EVENT, GLOSSARY, PILLARS, SESSIONS, SPEAKERS, TRACKS, speakerNamed, trackName } from '../data.ts';
import type { Pillar, Session, ThemeId } from '../data.ts';
import { Programme, ScheduleList, download } from '../Programme.tsx';
import { minutes, schedule, useSchedule } from '../schedule.ts';
import { AddButton, Info, Link, Next, PageHead, SessionRow } from '../ui.tsx';
import { SpeakerCards, TrackCards } from './Home.tsx';
import crowd from '../images/crowd.webp';
import factory from '../images/factory.webp';
import friends from '../images/friends.webp';
import greenhouse from '../images/greenhouse.webp';
import harbour from '../images/harbour.webp';

type Ask = (question: string) => void;
const PHOTOS: Record<ThemeId, [string, string]> = {
  climate: [factory, 'A factory worker in front of a bottling line'],
  finance: [greenhouse, 'A grower holding a crate of lettuce in a greenhouse'],
  circular: [friends, 'Three people smiling down at the camera'],
};

export function About() {
  return (
    <>
      <PageHead title="About" art={<Footprint />}>
        <p>A half day in Lagos for small and medium businesses that want to grow without costing the earth.</p>
      </PageHead>
      <section className="split">
        <div className="split-text">
          <h2>Why attend?</h2>
          <ul>
            <li>Hear practical ways to bring ESG into your business.</li>
            <li>Meet people solving the same problems.</li>
            <li>Learn how lenders judge a green project.</li>
            <li>Find funding and training you can apply for.</li>
            <li>Leave with one action to start on Monday.</li>
          </ul>
        </div>
        <div className="photos">
          <span><img className="drifting" src={harbour} alt="Cranes and boats at a working harbour" /></span>
          <span><img className="drifting" src={crowd} alt="A conference audience cheering with raised hands" /></span>
        </div>
      </section>
      <section className="who">
        <div className="wrap">
          <h2>Who will be there?</h2>
          <ul className="table">{AUDIENCE.map((name) => <li key={name}>{name}</li>)}</ul>
        </div>
      </section>
      <section className="focus">
        <div className="wrap">
          <h2>Areas of focus</h2>
          {PILLARS.map(({ id, summary, areas }) => (
            <div key={id}>
              <h3>{id}</h3>
              <p>{summary}</p>
              <ul className="table">{areas.map((name) => <li key={name}>{name}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <Next to="/tracks" name="Tracks">Pick the one that fits your business</Next>
    </>
  );
}

export function Tracks() {
  return (
    <>
      <PageHead title="Tracks" art={<TrackArt id="circular" />}>
        <p>Three tracks run side by side. Stay in one, or move between them.</p>
      </PageHead>
      <section className="tracks"><h2>Choose a track</h2><TrackCards /></section>
      <Next to="/programme" name="Programme">See every session by time</Next>
    </>
  );
}

export function Track({ id, ask }: { id: ThemeId; ask: Ask }) {
  const index = TRACKS.findIndex((track) => track.id === id);
  const track = TRACKS[index];
  const next = TRACKS[index + 1];
  const [photo, alt] = PHOTOS[id];
  return (
    <>
      <PageHead title={track.short} art={<TrackArt id={id} />} back={{ to: '/tracks', name: 'tracks' }}>
        <p>{track.intro}</p>
        <button type="button" className="pill pill-light" onClick={() => ask(`Plan my day around the ${track.short} track.`)}>Plan this track</button>
      </PageHead>
      <section className="split">
        <div className="split-text">
          <h2>You will ask</h2>
          <ul>{track.questions.map((question) => <li key={question}>{question}</li>)}</ul>
        </div>
        <div className="photos"><span><img className="drifting" src={photo} alt={alt} /></span></div>
      </section>
      <section className="list">
        <div className="wrap">
          <h2>Sessions</h2>
          <ul>{SESSIONS.filter((session) => session.track === id).map((session) => <SessionRow key={session.id} session={session} />)}</ul>
        </div>
      </section>
      {next
        ? <Next to={`/tracks/${next.id}`} name={next.short}>The next track</Next>
        : <Next to="/programme" name="Programme">See every session by time</Next>}
    </>
  );
}

export function ProgrammePage({ plan }: { plan: () => void }) {
  return (
    <>
      <PageHead title="Programme" art={<ClockArt />}>
        <p>{EVENT.date}, {EVENT.time}. Open a session to read more, or add it to your schedule.</p>
      </PageHead>
      <Programme onPlan={plan} />
      <Next to="/speakers" name="Speakers">Meet the people on stage</Next>
    </>
  );
}

export function SessionPage({ session }: { session: Session }) {
  const speaker = speakerNamed(session.speaker);
  const ordered = [...SESSIONS].sort((a, b) => minutes(a.start) - minutes(b.start));
  const next = ordered[ordered.indexOf(session) + 1];
  const sameTime = SESSIONS.filter((other) => other !== session && other.start < session.end && session.start < other.end);
  return (
    <>
      <PageHead title={session.title} back={{ to: '/programme', name: 'programme' }}
        art={session.track === 'plenary' ? <MicArt /> : <TrackArt id={session.track} />}>
        <p>{session.summary}</p>
        <AddButton session={session} />
      </PageHead>
      <dl className="facts">
        <div><dt>Time</dt><dd>{session.start} to {session.end}</dd></div>
        <div><dt>Track</dt><dd>{session.track === 'plenary' ? 'Main Hall' : <Link to={`/tracks/${session.track}`}>{trackName(session.track)}</Link>}</dd></div>
        <div><dt>Format</dt><dd>{session.format}</dd></div>
        <div><dt>Speaker</dt><dd>{speaker ? <Link to={`/speakers/${speaker.id}`}>{speaker.name}</Link> : <Link to="/speakers">All speakers</Link>}</dd></div>
      </dl>
      <section className="list">
        <div className="wrap">
          <h2>What you will learn</h2>
          <ul className="learn">{session.learn.map((item) => <li key={item}>{item}</li>)}</ul>
          {sameTime.length > 0 ? (
            <><h2>At the same time</h2><ul>{sameTime.map((other) => <SessionRow key={other.id} session={other} />)}</ul></>
          ) : null}
        </div>
      </section>
      {next
        ? <Next to={`/sessions/${next.id}`} name={next.title}>{`${next.start}, ${trackName(next.track)}`}</Next>
        : <Next to="/awards" name="Awards">Four awards for small businesses</Next>}
    </>
  );
}

export function Speakers() {
  return (
    <>
      <PageHead title="Speakers" art={<MicArt />}><p>Five people who have done the work and will tell you what went wrong.</p></PageHead>
      <section className="speakers"><h2>On stage</h2><SpeakerCards /></section>
      <Next to="/awards" name="Awards">Four awards for small businesses</Next>
    </>
  );
}

export function SpeakerPage({ speaker }: { speaker: (typeof SPEAKERS)[number] }) {
  const next = SPEAKERS[(SPEAKERS.indexOf(speaker) + 1) % SPEAKERS.length];
  return (
    <>
      <PageHead title={speaker.name} back={{ to: '/speakers', name: 'speakers' }}
        art={<span className="monogram" aria-hidden="true">{speaker.name.split(' ').map((part) => part[0]).join('')}</span>}>
        <p><strong>{speaker.role}</strong></p>
        <p>{speaker.bio}</p>
      </PageHead>
      <section className="quote"><p className="wrap">{speaker.quote}</p></section>
      <section className="list">
        <div className="wrap">
          <h2>Sessions</h2>
          <ul>{SESSIONS.filter((session) => session.speaker === speaker.name).map((session) => <SessionRow key={session.id} session={session} />)}</ul>
        </div>
      </section>
      <Next to={`/speakers/${next.id}`} name={next.name}>{next.role}</Next>
    </>
  );
}

export function Awards() {
  return (
    <>
      <PageHead title="Awards" art={<TrophyArt />}><p>Four awards for small businesses that changed something and can show it.</p></PageHead>
      <section className="awards">
        <ul className="wrap">
          {AWARDS.map(({ name, pillar, summary }) => (
            <li key={name}><h2>{name}</h2><p>{summary}</p><span>{pillar}</span></li>
          ))}
        </ul>
      </section>
      <section className="dark enter">
        <Drift count={5} />
        <div className="wrap">
          <h2>How to enter</h2>
          <ol>{AWARD_STEPS.map(({ name, text }) => <li key={name}><strong>{name}</strong>{text}</li>)}</ol>
          <p>This is a demo event, so entries are not open.</p>
        </div>
      </section>
      <Next to="/resources" name="Resources">Take the two minute ESG check</Next>
    </>
  );
}

const ANSWERS = [['Yes', 2], ['Partly', 1], ['No', 0]] as const;

function EsgCheck({ ask }: { ask: Ask }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const done = Object.keys(answers).length === CHECK.length;
  const scores = PILLARS.map(({ id }) => ({
    id, score: CHECK.reduce((sum, { pillar }, i) => sum + (pillar === id ? answers[i] ?? 0 : 0), 0),
  }));
  const lowest = Math.min(...scores.map(({ score }) => score));
  const focus: Pillar[] = scores.filter(({ score }) => score === lowest).map(({ id }) => id);
  const perfect = lowest === 4;
  return (
    <section className="check">
      <div className="wrap">
        <div>
          <h2>ESG check <Info label="About the check">Six quick questions to show where to start. It is a guide, not an audit. Your answers stay on this page unless you send them to the assistant.</Info></h2>
          {CHECK.map(({ question }, i) => (
            <fieldset key={question}>
              <legend>{question}</legend>
              {ANSWERS.map(([name, value]) => (
                <label key={name}>
                  <input type="radio" name={`check-${i}`} checked={answers[i] === value} onChange={() => setAnswers({ ...answers, [i]: value })} />
                  <span>{name}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        <div className="result" aria-live="polite">
          <h3>Your result</h3>
          <div className="plants" aria-hidden="true">
            {scores.map(({ id, score }) => (
              <span key={id} style={{ '--grow': 0.2 + score * 0.2 } as CSSProperties}>
                <svg viewBox="0 0 100 200"><g className="grow"><path d="M50 200V60" stroke="#016837" strokeWidth="7" /><path d="M50 150C14 148 4 124 4 98C34 98 50 118 50 150Z" fill="#2b8058" /><path d="M50 118C86 116 96 92 96 66C66 66 50 86 50 118Z" fill="#016837" /><path d="M50 68C30 50 32 24 50 6C68 24 70 50 50 68Z" fill="#e0c262" /></g></svg>
              </span>
            ))}
          </div>
          <ul>{scores.map(({ id, score }) => <li key={id}>{id}<strong>{score} of 4</strong></li>)}</ul>
          {done ? (
            <>
              <p>{perfect ? 'Strong in all three areas. Come and share what works.' : `Start with ${focus.join(' and ')}.`}</p>
              <button type="button" className="pill pill-green" onClick={() => ask(perfect
                ? 'My ESG check was strong in all areas. Plan a day where I can share what works and meet people.'
                : `My ESG check was weakest in ${focus.join(' and ')}. Plan my day to improve that.`)}>Plan my day from this</button>
            </>
          ) : <p>Answer all six questions to see where to start.</p>}
        </div>
      </div>
    </section>
  );
}

export function Resources({ ask }: { ask: Ask }) {
  return (
    <>
      <PageHead title="Resources" art={<BookArt />}><p>Find out where to start, and get plain words for the hard terms.</p></PageHead>
      <EsgCheck ask={ask} />
      <section className="list">
        <div className="wrap">
          <h2>ESG terms</h2>
          <div className="terms">{GLOSSARY.map(({ term, meaning }) => <details key={term} name="terms"><summary>{term}</summary><p>{meaning}</p></details>)}</div>
        </div>
      </section>
      <Next to="/pass" name="My pass">Your name and your day on one pass</Next>
    </>
  );
}

function tilt({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) {
  const { width, height, left, top } = currentTarget.getBoundingClientRect();
  currentTarget.style.setProperty('--px', String((clientX - left) / width - 0.5));
  currentTarget.style.setProperty('--py', String((clientY - top) / height - 0.5));
}

export function Pass({ plan }: { plan: () => void }) {
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const count = useSchedule().length;
  return (
    <section className="pass-page">
      <Drift />
      <div className="wrap">
        <div className="pass-form">
          <h1 tabIndex={-1}>My pass</h1>
          <p className="lead">Add your name to see it on the pass. Nothing you type here is saved or sent.</p>
          <label>Name<input value={name} maxLength={28} autoComplete="off" onChange={(event) => setName(event.target.value)} /></label>
          <label>Business<input value={business} maxLength={34} autoComplete="off" onChange={(event) => setBusiness(event.target.value)} /></label>
          <div className="buttons">
            {count > 0 ? <button type="button" className="pill pill-light" onClick={() => download(schedule.sessions())}>Save to calendar</button> : null}
            <button type="button" className="pill pill-green" onClick={plan}>{count > 0 ? 'Change my day' : 'Plan my day'}</button>
          </div>
        </div>
        <div className="pass-hang" onPointerMove={tilt}>
          <div className="pass">
            <span className="pass-slot" aria-hidden="true" />
            <p className="pass-event">TableMark <span>Conference</span></p>
            <p className="pass-name">{name || 'Your name'}</p>
            <p>{business || 'Your business'}</p>
            <div className="mine"><ScheduleList /></div>
            <p className="pass-date">{EVENT.date}<br />Demo pass, not valid for entry</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function NotFound() {
  return (
    <PageHead title="Page not found" art={<Footprint />}>
      <p>This page does not exist or has moved.</p>
      <Link className="pill pill-light" to="/">Go to the home page</Link>
    </PageHead>
  );
}
