import { DomObserver } from './observer.js';
import { startObservation, type ObservationSummary } from './observation-runtime.js';

/** Isolated-world diagnostics: aggregate only, never written into the page. */
((): void => {
  if (window.top !== window || location.origin !== 'https://chatgpt.com') return;
  let latest: ObservationSummary | null = null;
  let stop: (() => void) | null = null;
  const begin = (): void => {
    if (stop !== null) return;
    try {
      stop = startObservation(new DomObserver(document, window), summary => { latest = summary; });
    } catch {
      latest = null;
    }
  };
  const end = (): void => {
    stop?.();
    stop = null;
    latest = null;
  };
  // Available only in the extension's isolated DevTools execution context.
  Object.defineProperty(globalThis, '__sessionMonitorObservation', {
    configurable: true, enumerable: false, value: () => latest === null ? null : {...latest}
  });
  window.addEventListener('pagehide', end);
  window.addEventListener('pageshow', begin);
  begin();
})();
