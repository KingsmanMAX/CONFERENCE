import { useState } from 'react';
import type { ReactNode } from 'react';
import { BarsArt, Floaters, JarArt, SafetyArt, SaveArt, SendArt } from '../art.tsx';
import { bank, between, spending, total, useBank } from '../bank.ts';
import { FEES, MESSAGES, TIPS, naira } from '../data.ts';
import type { Category } from '../data.ts';
import { BankCard, Entries, FreezeSwitch, Goals, Info, Link, MotionButton, MoveMoney, Next, PageHead, Phone, follow } from '../ui.tsx';
import type { Move } from '../ui.tsx';

export type Ask = (question: string) => void;
export const PROMPTS = ['Where did my money go this month?', 'I lost my card!', 'Send ₦5,000 to Bola'];

const Prompt = ({ ask, children }: { ask: Ask; children: string }) => (
  <button type="button" className="prompt" onClick={() => ask(children)}>{children}</button>
);

function Split({ tone, art, flip, children }: { tone: string; art: ReactNode; flip?: boolean; children: ReactNode }) {
  return <section className="split" data-tone={tone} data-flip={flip || undefined}><div className="wrap"><div>{children}</div><div className="art">{art}</div></div></section>;
}

export function Home({ ask }: { ask: Ask }) {
  return (
    <>
      <header className="hero" onPointerMove={follow}>
        <Floaters />
        <div className="wrap">
          <div>
            <h1 tabIndex={-1}>Money that asks first</h1>
            <p className="lead">Ask the assistant to explain your spending, grow a goal or send money. Nothing leaves your account until you say yes.</p>
            <div className="buttons"><Link className="pill" to="/demo">Try the demo</Link><MotionButton /></div>
          </div>
          <div className="phones"><Phone screen="spending" /><Phone screen="home" /></div>
        </div>
      </header>
      <section className="offer" data-tone="ink">
        <div className="wrap">
          <h2>Ask the assistant <Info label="About the assistant">It answers with your own AI account, such as ChatGPT, Claude or Gemini. You choose the account and approve this site first. AI Connect by TensorPass makes the link.</Info></h2>
          <div className="prompts">{PROMPTS.map((prompt) => <Prompt key={prompt} ask={ask}>{prompt}</Prompt>)}</div>
        </div>
      </section>
      <Split tone="white" art={<SendArt />}>
        <h2>Send</h2><p>Pick a person, type an amount and check the details. Bills work the same way.</p><Link className="more" to="/send">See how sending works</Link>
      </Split>
      <Split tone="mint" art={<SaveArt />} flip>
        <h2>Save</h2><p>Name a goal, set a target and watch it grow with every coin.</p><Link className="more" to="/save">Plan a goal</Link>
      </Split>
      <Split tone="white" art={<BankCard />}>
        <h2>Lost your card?</h2><p>Freeze it here and it stops working at once. Try it now.</p><FreezeSwitch /><Link className="more" to="/cards">More about cards</Link>
      </Split>
      <Split tone="ink" art={<SafetyArt />} flip>
        <h2>Stay safe</h2><p>Can you tell a scam from a real message? Practise on four of them.</p><Link className="more" to="/safety">Take the scam test</Link>
      </Split>
      <Split tone="pale" art={<JarArt />}>
        <h2>Clear fees</h2><p>Every cost sits on one page, in plain words.</p><Link className="more" to="/fees">See the fees</Link>
      </Split>
      <Next to="/send" name="Send">Pay people and bills</Next>
    </>
  );
}

export function Send({ ask }: { ask: Ask }) {
  return (
    <>
      <PageHead title="Send" tone="white" art={<SendArt />}><p>Choose who, choose how much, check it, send it. Or just ask.</p><Prompt ask={ask}>Send ₦5,000 to Bola</Prompt></PageHead>
      <section className="work" data-tone="grey"><div className="wrap two">
        <div className="panel"><h2>Send money</h2><MoveMoney move="send" /></div>
        <div className="panel"><h2>Pay a bill</h2><MoveMoney move="pay" /></div>
      </div></section>
      <section className="steps" data-tone="ink"><div className="wrap"><h2>You decide</h2><ol>
        <li><strong>You ask</strong>Type it like a message: who and how much.</li>
        <li><strong>It shows you</strong>A card lists the amount, the person, the fee and your balance after.</li>
        <li><strong>You say yes or no</strong>If you decline, nothing changes.</li>
      </ol></div></section>
      <Next to="/save" name="Save">Turn a wish into a plan</Next>
    </>
  );
}

function Planner({ ask }: { ask: Ask }) {
  const [target, setTarget] = useState(200000);
  const [monthly, setMonthly] = useState(20000);
  const months = Math.ceil(target / monthly);
  return (
    <div className="panel planner">
      <h2>Goal planner</h2>
      <label>I need <output>{naira(target)}</output><input type="range" min={20000} max={1000000} step={10000} value={target} onChange={(event) => setTarget(Number(event.target.value))} /></label>
      <label>I can save each month <output>{naira(monthly)}</output><input type="range" min={5000} max={100000} step={5000} value={monthly} onChange={(event) => setMonthly(Number(event.target.value))} /></label>
      <p className="answer" aria-live="polite"><strong>{months} {months === 1 ? 'month' : 'months'}</strong>without interest</p>
      <button type="button" className="pill" onClick={() => ask(`Create a goal called Trip with a target of ${naira(target)}. Can I afford ${naira(monthly)} a month?`)}>Ask about this plan</button>
    </div>
  );
}

export function Save({ ask }: { ask: Ask }) {
  return (
    <>
      <PageHead title="Save" tone="mint" art={<SaveArt />}><p>Small amounts add up. Give each one a job.</p></PageHead>
      <section className="work" data-tone="white"><div className="wrap two">
        <Planner ask={ask} />
        <div className="panel"><h2>My goals</h2><Goals /><h3>Add money</h3><MoveMoney move="save" /></div>
      </div></section>
      <Next to="/cards" name="Cards">Freeze a lost card in one tap</Next>
    </>
  );
}

export function Cards({ ask }: { ask: Ask }) {
  return (
    <>
      <PageHead title="Cards" tone="ink" art={<BankCard />}><p>Lost it? Freeze it. Found it? Turn it back on.</p><FreezeSwitch /></PageHead>
      <section className="steps" data-tone="white"><div className="wrap"><h2>If your card goes missing</h2><ol>
        <li><strong>Freeze it</strong>New payments stop at once.</li>
        <li><strong>Check payments</strong>Look for anything you did not make.</li>
        <li><strong>Turn it on or replace it</strong>Your money stays in your account either way.</li>
      </ol><Prompt ask={ask}>I lost my card!</Prompt></div></section>
      <section className="note" data-tone="mint"><div className="wrap"><p>The assistant can freeze your card right away, because that protects you. To turn it back on, it has to ask.</p></div></section>
      <Next to="/spending" name="Spending">See where the money goes</Next>
    </>
  );
}

export function Spending({ ask }: { ask: Ask }) {
  const { entries } = useBank();
  const [category, setCategory] = useState<Category | null>(null);
  const month = between(entries, 30);
  const list = spending(month);
  const before = spending(between(entries, 60, 30));
  const change = total(list) - total(before);
  return (
    <>
      <PageHead title="Spending" tone="white" art={<BarsArt />}><p>Thirty days at a glance, then every payment behind it.</p><Prompt ask={ask}>Where did my money go this month?</Prompt></PageHead>
      <section className="work" data-tone="grey"><div className="wrap two">
        <div className="panel">
          <h2>{naira(total(list))}</h2>
          <p>{change === 0 ? 'The same as' : `${naira(Math.abs(change))} ${change > 0 ? 'more' : 'less'} than`} the 30 days before</p>
          <div className="bars" role="group" aria-label="Choose a category">
            {list.map(({ category: name, total: value }) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(category === name ? null : name)}>
                <span>{name}</span><strong>{naira(value)}</strong><span className="bar"><span data-category={name} style={{ width: `${(value / list[0].total) * 100}%` }} /></span>
              </button>
            ))}
          </div>
        </div>
        <div className="panel"><h2>{category ?? 'All payments'}</h2><Entries entries={month.filter((entry) => entry.amount < 0 && (!category || entry.category === category))} /></div>
      </div></section>
      <Next to="/fees" name="Fees">Every cost on one page</Next>
    </>
  );
}

export function Fees() {
  return (
    <>
      <PageHead title="Fees" tone="pale" art={<JarArt />}><p>If it is not on this page, it costs nothing.</p></PageHead>
      <section className="fees" data-tone="white"><div className="wrap"><h2>All fees</h2>
        <dl>{FEES.map(({ name, cost, note }) => <div key={name}><dt>{name}<small>{note}</small></dt><dd>{cost}</dd></div>)}</dl>
        <p>These are sample fees for a made up bank.</p>
      </div></section>
      <Next to="/safety" name="Safety">Can you spot the scam?</Next>
    </>
  );
}

function ScamTest() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const score = answers.filter((answer, i) => answer === MESSAGES[i].scam).length;
  if (step === MESSAGES.length) {
    return (
      <div className="test" aria-live="polite"><p className="score">{score} of {MESSAGES.length}</p>
        <p>{score === MESSAGES.length ? 'You spotted them all. Share the test with someone you care about.' : 'Good practice. Read the tips below, then try again.'}</p>
        <button type="button" className="pill" onClick={() => { setStep(0); setAnswers([]); }}>Try again</button></div>
    );
  }
  const message = MESSAGES[step];
  const answered = answers.length > step;
  const right = answers[step] === message.scam;
  return (
    <div className="test">
      <p>Message {step + 1} of {MESSAGES.length}</p>
      <blockquote key={step}><strong>{message.from}</strong>{message.text}</blockquote>
      <div aria-live="polite">{answered ? <p className="verdict" data-right={right || undefined}><strong>{right ? 'Right.' : 'Not this time.'} It is {message.scam ? 'a scam' : 'fine'}.</strong> {message.why}</p> : null}</div>
      {answered
        ? <button type="button" className="pill" onClick={() => setStep(step + 1)}>{step + 1 === MESSAGES.length ? 'See my score' : 'Next message'}</button>
        : <div className="buttons"><button type="button" className="pill" onClick={() => setAnswers([...answers, true])}>Scam</button><button type="button" className="pill quiet" onClick={() => setAnswers([...answers, false])}>Looks fine</button></div>}
    </div>
  );
}

export function Safety() {
  return (
    <>
      <PageHead title="Safety" tone="ink" art={<SafetyArt />}><p>Scammers copy people you trust. Learn their tricks here, where nothing is at stake.</p></PageHead>
      <section className="work" data-tone="mint"><div className="wrap two"><div><h2>Scam test</h2><p>Four messages. Decide which ones to trust.</p></div><ScamTest /></div></section>
      <section className="tips" data-tone="white"><div className="wrap"><h2>Four habits</h2><ul>{TIPS.map(({ name, text }) => <li key={name}><strong>{name}</strong>{text}</li>)}</ul></div></section>
      <Next to="/demo" name="Demo">Use the whole account</Next>
    </>
  );
}

export function Demo({ ask }: { ask: Ask }) {
  const { balance, entries } = useBank();
  const [move, setMove] = useState<Move>('send');
  const [all, setAll] = useState(false);
  return (
    <section className="demo" data-tone="grey">
      <div className="wrap">
        <div className="demo-head"><h1 tabIndex={-1}>Demo account</h1><button type="button" className="pill quiet" onClick={() => bank.reset()}>Start over</button></div>
        <div className="demo-grid">
          <div className="demo-main">
            <div className="balance"><p>Balance</p><strong aria-live="polite">{naira(balance)}</strong><p>Pretend money</p></div>
            <div className="panel">
              <div className="tabs" role="group" aria-label="Move money">{([['send', 'Send'], ['pay', 'Pay a bill'], ['save', 'Save']] as const).map(([id, name]) => <button key={id} type="button" aria-pressed={move === id} onClick={() => setMove(id)}>{name}</button>)}</div>
              <MoveMoney key={move} move={move} />
            </div>
            <div className="panel"><h2>Payments</h2><Entries entries={all ? entries : entries.slice(0, 7)} /><button type="button" className="more" onClick={() => setAll(!all)}>{all ? 'Show fewer' : 'Show all'}</button></div>
          </div>
          <div className="demo-side">
            <div className="panel"><h2>Ask</h2><div className="prompts">{[...PROMPTS, 'Put ₦10,000 in my laptop goal'].map((prompt) => <Prompt key={prompt} ask={ask}>{prompt}</Prompt>)}</div></div>
            <div className="panel"><h2>Card</h2><BankCard /><FreezeSwitch /></div>
            <div className="panel"><h2>Goals</h2><Goals /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function NotFound() {
  return <PageHead title="Page not found" tone="pale" art={<JarArt />}><p>This page does not exist or has moved.</p><Link className="pill" to="/">Go to the home page</Link></PageHead>;
}
