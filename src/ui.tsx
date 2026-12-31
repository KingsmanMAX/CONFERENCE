import { useEffect, useId, useRef, useState } from 'react';
import type { AnchorHTMLAttributes, FormEvent, PointerEvent, ReactNode } from 'react';
import { Figure } from './art.tsx';
import { bank, between, spending, total, useBank } from './bank.ts';
import { BILLS, CONTACTS, naira } from './data.ts';
import type { Entry } from './data.ts';
import { setMotionOff, useMotionOff } from './motion.ts';
import { href, navigate } from './router.ts';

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

export function MotionButton() {
  const off = useMotionOff();
  return <button type="button" className="motion" aria-pressed={off} onClick={() => setMotionOff(!off)}>{off ? 'Play motion' : 'Pause motion'}</button>;
}

export function PageHead({ title, tone, art, children }: { title: string; tone: string; art: ReactNode; children: ReactNode }) {
  return (
    <header className="page-head" data-tone={tone}>
      <div className="wrap">
        <div><h1 tabIndex={-1}>{title}</h1><div className="lead">{children}</div></div>
        <div className="art">{art}</div>
      </div>
    </header>
  );
}

export function Next({ to, name, children }: { to: string; name: string; children: string }) {
  return (
    <Link className="next" to={to}>
      <span className="wrap"><span>Next</span><strong>{name}</strong><span>{children}</span>
        <svg viewBox="0 0 80 40" aria-hidden="true"><path d="M2 20h72M56 4l18 16-18 16" /></svg></span>
    </Link>
  );
}

// Sets --px and --py from -0.5 to 0.5 as the pointer crosses an element, for CSS to tilt with.
export function follow({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) {
  const { width, height, left, top } = currentTarget.getBoundingClientRect();
  currentTarget.style.setProperty('--px', String((clientX - left) / width - 0.5));
  currentTarget.style.setProperty('--py', String((clientY - top) / height - 0.5));
}

// The demo card. It ices over when it is frozen, here and everywhere else it is drawn.
export function BankCard() {
  const { frozen } = useBank();
  return (
    <div className="card-tilt" onPointerMove={follow}>
      <div className="bank-card" data-frozen={frozen || undefined} role="img" aria-label={`Trustova demo card, ${frozen ? 'frozen' : 'on'}`}>
        <svg className="card-mark" viewBox="0 0 275 341" aria-hidden="true"><Figure fill="#ffffff" /></svg>
        <strong>Trustova</strong><span className="chip" /><span className="card-name">Sample card<br />No real number</span>
        <span className="ice" />
      </div>
    </div>
  );
}

export function FreezeSwitch() {
  const { frozen } = useBank();
  return (
    <button type="button" role="switch" aria-checked={frozen} className="switch" onClick={() => bank.setFrozen(!frozen)}>
      <span>Freeze card</span><span className="track"><span /></span><span className="switch-state">{frozen ? 'Frozen' : 'Card is on'}</span>
    </button>
  );
}

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

export function Entries({ entries }: { entries: Entry[] }) {
  return (
    <ul className="entries">
      {entries.map((entry) => (
        <li key={entry.id} data-category={entry.category}>
          <span className="dot" aria-hidden="true">{entry.name[0]}</span>
          <span>{entry.name}<small>{entry.category}, {day.format(new Date(entry.at))}</small></span>
          <strong>{entry.amount > 0 ? '+' : ''}{naira(entry.amount)}</strong>
        </li>
      ))}
    </ul>
  );
}

export function Goals({ limit }: { limit?: number }) {
  const { goals } = useBank();
  return (
    <ul className="goals">
      {goals.slice(0, limit).map(({ id, name, target, saved }) => {
        const part = Math.min(1, saved / target);
        return (
          <li key={id}>
            <span>{name}</span><strong>{naira(saved)}</strong><small>of {naira(target)}</small>
            <span className="meter" role="img" aria-label={`${Math.floor(part * 100)}% saved`}><span style={{ width: `${part * 100}%` }} /></span>
          </li>
        );
      })}
    </ul>
  );
}

// The app on a phone. It shows the same sample account as the rest of the site, so it changes with it.
export function Phone({ screen }: { screen: 'home' | 'spending' }) {
  const { balance, entries, frozen } = useBank();
  const month = between(entries, 30);
  const list = spending(month);
  return (
    <div className="phone" aria-hidden="true" inert>
      <div className="phone-top"><small>{screen === 'home' ? 'Sample account' : 'Last 30 days'}</small><b>{screen === 'home' ? 'Hello, Ada' : 'Spending'}</b></div>
      {screen === 'home' ? (
        <>
          <div className="phone-balance"><small>Balance</small><b>{naira(balance)}</b><small>{frozen ? 'Card frozen' : 'Card on'}</small></div>
          <b className="phone-title">Goals</b><Goals limit={4} />
          <b className="phone-title">Latest</b><Entries entries={entries.slice(0, 3)} />
        </>
      ) : (
        <>
          <div className="phone-balance"><small>You spent</small><b>{naira(total(list))}</b>
            <span className="phone-bars">{list.map(({ category, total: value }) => <i key={category} style={{ height: `${(value / list[0].total) * 100}%` }} />)}</span></div>
          <b className="phone-title">Latest</b><Entries entries={month.slice(0, 6)} />
        </>
      )}
      <div className="phone-bar"><i /><i /><span><svg viewBox="0 0 275 341"><Figure fill="#060606" /></svg></span><i /><i /></div>
    </div>
  );
}

export type Move = 'send' | 'pay' | 'save';
const MOVES = {
  send: { title: 'Send', field: 'To', verb: 'Send' },
  pay: { title: 'Pay a bill', field: 'Bill', verb: 'Pay' },
  save: { title: 'Save', field: 'Goal', verb: 'Save' },
};

// Moves pretend money by hand: fill in, check, confirm. It only offers people and bills from the sample account.
export function MoveMoney({ move, onDone }: { move: Move; onDone?: () => void }) {
  const { goals, balance } = useBank();
  const options: { id: string; name: string }[] = move === 'send' ? CONTACTS : move === 'pay' ? BILLS : goals;
  const [target, setTarget] = useState(options[0].id);
  const [amount, setAmount] = useState('');
  const [stage, setStage] = useState<'edit' | 'check' | 'done'>('edit');
  const [error, setError] = useState('');
  const box = useRef<HTMLFormElement>(null);
  const first = useRef(true);
  const { field, verb } = MOVES[move];
  const value = Number(amount);
  const name = options.find(({ id }) => id === target)?.name ?? '';
  useEffect(() => {
    if (!first.current) {
      box.current?.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
    }
    first.current = false;
  }, [stage]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (stage === 'done') {
      setAmount('');
      setStage('edit');
      return;
    }
    if (!Number.isInteger(value) || value < 1) {
      setError('Enter a whole amount, 1 or more.');
      return;
    }
    if (value > balance) {
      setError(`You have ${naira(balance)}. Enter a smaller amount.`);
      return;
    }
    setError('');
    if (stage === 'edit') {
      setStage('check');
      return;
    }
    if (move === 'send') bank.send(target, value);
    else if (move === 'pay') bank.pay(target, value);
    else bank.save(target, value);
    setStage('done');
    onDone?.();
  }

  return (
    <form ref={box} className="move" onSubmit={submit} noValidate>
      {stage === 'edit' ? (
        <>
          <label>{field}<select value={target} onChange={(event) => setTarget(event.target.value)}>{options.map(({ id, name: text }) => <option key={id} value={id}>{text}</option>)}</select></label>
          <label>Amount<span className="money"><span aria-hidden="true">₦</span><input data-focus inputMode="numeric" autoComplete="off" value={amount} aria-invalid={error ? true : undefined} aria-describedby="move-error"
            onChange={(event) => { setAmount(event.target.value.replace(/\D/g, '').slice(0, 9)); setError(''); }} /></span></label>
          <p id="move-error" className="error" role="alert">{error}</p>
          <button type="submit" className="pill">Check</button>
        </>
      ) : stage === 'check' ? (
        <>
          <Change verb={verb} amount={value} name={name} />
          <div className="buttons"><button type="submit" className="pill" data-focus>{verb} {naira(value)}</button><button type="button" className="pill quiet" onClick={() => setStage('edit')}>Go back</button></div>
        </>
      ) : (
        <>
          <p className="done" role="status"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" /><path d="M17 31l9 9 18-20" /></svg>{naira(value)} to {name}</p>
          <button type="submit" className="pill quiet" data-focus>Do another</button>
        </>
      )}
    </form>
  );
}

// What a payment will do, in the same shape here and on the assistant's approval card.
export function Change({ verb, amount, name }: { verb: string; amount: number; name: string }) {
  const { balance } = useBank();
  const enough = Number.isInteger(amount) && amount > 0 && amount <= balance;
  return (
    <dl className="change">
      <div><dt>{verb}</dt><dd>{Number.isFinite(amount) ? naira(amount) : 'Unknown amount'}</dd></div>
      <div><dt>To</dt><dd>{name}</dd></div>
      <div><dt>Fee</dt><dd>₦0</dd></div>
      <div><dt>Balance after</dt><dd>{enough ? naira(balance - amount) : 'Not possible'}</dd></div>
    </dl>
  );
}
