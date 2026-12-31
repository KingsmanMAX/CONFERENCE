import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { ToolCall } from '@tensorpass/aiconnect';
import { AiChatPopup } from '@tensorpass/aiconnect-react';
import type { AiModuleHandle, ChatTurn } from '@tensorpass/aiconnect-react';
import { Logo } from './art.tsx';
import { bank } from './bank.ts';
import type { Entry } from './data.ts';
import { Cards, Demo, Fees, Home, NotFound, PROMPTS, Safety, Save, Send, Spending } from './pages/Pages.tsx';
import type { Ask } from './pages/Pages.tsx';
import { usePath } from './router.ts';
import { PAGES } from './routes.ts';
import { APPROVAL, SYSTEM, TOOL_LABELS, bankTools } from './tools.ts';
import { Change, Entries, Link, MotionButton } from './ui.tsx';

const NAV = [['Send', '/send'], ['Save', '/save'], ['Cards', '/cards'], ['Spending', '/spending'], ['Fees', '/fees'], ['Safety', '/safety']];

// Receipts under an answer. They come from the tool's result, not from the model's words.
function receipts(turn: ChatTurn) {
  const entries = turn.tools.flatMap(({ result }): Entry[] => {
    try {
      const { receipt } = JSON.parse(result ?? '{}') as { receipt?: Entry };
      return receipt?.id ? [receipt] : [];
    } catch {
      return [];
    }
  });
  return entries.length > 0 ? <div className="receipt"><strong>Receipt</strong><Entries entries={entries} /></div> : null;
}

// What an action will do, on the card that asks the visitor to approve it. The names come from the account.
function changeDetails({ name, arguments: args }: ToolCall) {
  try {
    const amount = Number(args.amount);
    switch (name) {
      case 'send_money': return <Change verb="Send" amount={amount} name={bank.contact(args.to).name} />;
      case 'pay_bill': return <Change verb="Pay" amount={amount} name={bank.bill(args.bill).name} />;
      case 'save_to_goal': return <Change verb="Save" amount={amount} name={bank.goal(args.goal).name} />;
      case 'unfreeze_card': return <p>Your card will work for payments again.</p>;
      default: return undefined;
    }
  } catch {
    return <p>This does not match anyone or anything in the account, so it will not go through.</p>;
  }
}

function pageAt(path: string, ask: Ask): ReactNode {
  switch (path) {
    case '/': return <Home ask={ask} />;
    case '/send': return <Send ask={ask} />;
    case '/save': return <Save ask={ask} />;
    case '/cards': return <Cards ask={ask} />;
    case '/spending': return <Spending ask={ask} />;
    case '/fees': return <Fees />;
    case '/safety': return <Safety />;
    case '/demo': return <Demo ask={ask} />;
    default: return <NotFound />;
  }
}

function Nav({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <nav className="nav" aria-label="Main" data-open={open || undefined}>
      <Link to="/" aria-label="Trustova home"><Logo /></Link>
      <button type="button" className="menu" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <div className="nav-links" id="nav-links">{NAV.map(([name, to]) => <Link key={to} to={to} aria-current={path === to ? 'page' : undefined}>{name}</Link>)}</div>
      <Link className="pill" to="/demo">Try the demo</Link>
    </nav>
  );
}

export function App() {
  const chat = useRef<AiModuleHandle>(null);
  const main = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const path = usePath();
  const lastPath = useRef(path);
  const ask: Ask = (question) => {
    setOpen(true);
    chat.current?.ask(question);
  };
  useEffect(() => {
    const page = PAGES.find((item) => item.path === path);
    document.title = path === '/' ? 'Trustova' : `${page?.title ?? 'Page not found'} | Trustova`;
    // A screen reader starts at the new page's title. The chat keeps the focus while the visitor is in it.
    if (lastPath.current !== path && !document.activeElement?.closest('[class*="aic-"]')) {
      main.current?.querySelector('h1')?.focus({ preventScroll: true });
    }
    lastPath.current = path;
  }, [path]);
  return (
    <>
      <p className="notice"><strong>Demo.</strong> Trustova is not a real bank and the money is pretend.</p>
      <Nav path={path} />
      <main ref={main} key={path}>{pageAt(path, ask)}</main>
      <footer><div className="wrap">
        <div><Logo /><p>A design and AI demo, not a bank. Never enter real bank details here. The people, shops, fees and money are invented.</p></div>
        <ul>{[...NAV, ['Demo account', '/demo']].map(([name, to]) => <li key={to}><Link to={to}>{name}</Link></li>)}</ul>
        <div><p>Built with <a href="https://github.com/tensorpass/aiconnect">AI Connect</a></p><p><a href="https://github.com/KingsmanMAX/CONFERENCE">View the code</a></p><MotionButton /></div>
      </div></footer>
      <AiChatPopup
        ref={chat}
        open={open}
        onOpenChange={setOpen}
        title="Trustova assistant"
        intro="Ask about the sample account. I will check with you before any money moves."
        placeholder="Ask about your money"
        launcherLabel="Ask"
        system={SYSTEM}
        tools={bankTools}
        toolLabels={TOOL_LABELS}
        approval={APPROVAL}
        approvalDetails={changeDetails}
        renderToolResults={receipts}
        suggestions={PROMPTS}
        credit
      />
    </>
  );
}
