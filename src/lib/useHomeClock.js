import { useCallback, useSyncExternalStore } from 'react';
import { latestFreshnessBoundary } from './planHelpers.js';

const subscribers = new Set();
let now = Date.now();
let timer;
function refresh() {
  now = Date.now();
  for (const notify of subscribers) notify();
}
function subscribe(notify) {
  subscribers.add(notify);
  if (subscribers.size === 1) {
    refresh();
    timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
  }
  return () => {
    subscribers.delete(notify);
    if (!subscribers.size) {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    }
  };
}

export function useHomeClock() {
  return useSyncExternalStore(subscribe, () => now);
}

// Model inputs only change when a reading becomes current or crosses the stale threshold.
export function useReadingClock(readingsByObject) {
  const getBoundary = useCallback(() => latestFreshnessBoundary(readingsByObject, now), [readingsByObject]);
  return useSyncExternalStore(subscribe, getBoundary);
}
