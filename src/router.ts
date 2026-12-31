// A small router on the browser's own history. Each page also exists as a file (scripts/pages.ts), so links can be
// shared and reloaded.

import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { motionOff } from './motion.ts';

const BASE = (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '');
const listeners = new Set<() => void>();

export const href = (path: string): string => (path === '/' ? `${BASE}/` : `${BASE}${path}/`);

function current(): string {
  const path = location.pathname.startsWith(BASE) ? location.pathname.slice(BASE.length) : location.pathname;
  return path.replace(/\/+$/, '') || '/';
}

const emit = () => listeners.forEach((listener) => listener());

export function navigate(path: string): void {
  if (path === current()) {
    window.scrollTo({ top: 0, behavior: motionOff() ? 'auto' : 'smooth' });
    return;
  }
  const change = () => {
    history.pushState(null, '', href(path));
    flushSync(emit);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  if (document.startViewTransition && !motionOff()) {
    document.startViewTransition(change);
  } else {
    change();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

export const usePath = (): string => useSyncExternalStore(subscribe, current);
