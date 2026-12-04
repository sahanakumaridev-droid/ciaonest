import { useEffect, useState } from 'react';

/**
 * @param {T} value
 * @param {number} [delay=400]
 * @returns {T}
 * @template {unknown} T
 */
export function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export default useDebouncedValue;
