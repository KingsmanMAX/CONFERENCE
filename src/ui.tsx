import { useId } from 'react';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { trackName } from './data.ts';
import type { Session } from './data.ts';
import { setMotionOff, useMotionOff } from './motion.ts';
import { href, navigate } from './router.ts';
import { clashes, schedule, useSchedule } from './schedule.ts';

export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...rest} href={href(to)} onClick={(event) => {
      onClick?.(event);
      if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        navigate(to);
      }
    }} />
  );
}

export function Info({ label, children }: { label: string; children: string }) {
  const id = useId();
  return (
    <span className="info">
      <button type="button" popoverTarget={id} aria-label={label}>i</button>
      <span id={id} popover="auto" className="info-text">{children}</span>
    </span>
  );
}

// The top of an inner page: its title beside a moving illustration.
export function PageHead({ title, children, art, back }: {
  title: string; children?: ReactNode; art: ReactNode; back?: { to: string; name: string };
}) {
  return (
    <header className="page-head">
      <div className="wrap">
        <div>
          {back ? <Link className="back" to={back.to}>Back to {back.name}</Link> : null}
          <h1 tabIndex={-1}>{title}</h1>
          <div className="lead">{children}</div>
        </div>
        <div className="art">{art}</div>
      </div>
    </header>
  );
}

// The way on to the next page, at the end of each one.
export function Next({ to, name, children }: { to: string; name: string; children: string }) {
  return (
    <Link className="next" to={to}>
      <span className="wrap">
        <span>Next</span>
        <strong>{name}</strong>
        <span>{children}</span>
        <svg viewBox="0 0 80 40" aria-hidden="true"><path d="M2 20h72M56 4l18 16-18 16" /></svg>
      </span>
    </Link>
  );
}

export function AddButton({ session }: { session: Session }) {
  const picked = useSchedule().includes(session.id);
  const inTheWay = picked ? [] : schedule.sessions().filter((other) => clashes(session, other));
  const name = picked ? 'Remove' : inTheWay.length > 0 ? 'Swap in' : 'Add';
  return (
    <div className="adding">
      <button type="button" className="add" aria-pressed={picked} aria-label={`${name} ${session.title}`}
        onClick={() => (picked ? schedule.remove(session.id) : schedule.swapIn(session))}>{name}</button>
      {inTheWay.length > 0 ? <small>Replaces {inTheWay.map(({ title }) => title).join(' and ')}</small> : null}
    </div>
  );
}

export function SessionRow({ session }: { session: Session }) {
  return (
    <li className="row" data-track={session.track}>
      <span className="row-time">{session.start}</span>
      <div>
        <h3><Link to={`/sessions/${session.id}`}>{session.title}</Link></h3>
        <p>{session.speaker}, {trackName(session.track)}</p>
      </div>
      <AddButton session={session} />
    </li>
  );
}

// Turns the site's moving parts off and on, from every button at once. It starts off for people whose device asks for
// less motion.
export function MotionButton() {
  const off = useMotionOff();
  return (
    <button type="button" className="motion" aria-pressed={off} onClick={() => setMotionOff(!off)}>
      {off ? 'Play motion' : 'Pause motion'}
    </button>
  );
}
