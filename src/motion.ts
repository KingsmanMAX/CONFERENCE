import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
let off = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const motionOff = (): boolean => off;

export function setMotionOff(next: boolean): void {
  off = next;
  document.documentElement.dataset.motion = off ? 'off' : 'on';
  listeners.forEach((listener) => listener());
}

if (typeof document !== 'undefined') {
  setMotionOff(off);
}

export const useMotionOff = (): boolean => useSyncExternalStore((listener) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}, motionOff);
