/**
 * Throttle async submit handlers (default 500ms between invocations).
 */

import { useRef, useCallback } from 'react';

/**
 * @param {(...args: unknown[]) => Promise<void>|void} fn
 * @param {number} [delayMs=500]
 */
export function useThrottledSubmit(fn, delayMs = 500) {
  const lastRunRef = useRef(0);
  const inFlightRef = useRef(false);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  return useCallback(
    async (...args) => {
      const now = Date.now();
      if (inFlightRef.current || now - lastRunRef.current < delayMs) {
        return;
      }
      lastRunRef.current = now;
      inFlightRef.current = true;
      try {
        await fnRef.current(...args);
      } finally {
        inFlightRef.current = false;
      }
    },
    [delayMs],
  );
}

export default useThrottledSubmit;
