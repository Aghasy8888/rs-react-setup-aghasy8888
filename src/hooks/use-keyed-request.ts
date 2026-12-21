import { useEffect, useRef, useState } from 'react';
import type { KeyedResult } from '../types';

export const useKeyedRequest = <T>(
  key: string | null,
  load: (signal: AbortSignal) => Promise<T | null>,
): T | null => {
  const loadRef = useRef(load);
  const [stored, setStored] = useState<KeyedResult<T> | null>(null);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    if (key === null) {
      return;
    }

    const controller = new AbortController();

    const run = async () => {
      try {
        const result = await loadRef.current(controller.signal);

        if (controller.signal.aborted || result === null) {
          return;
        }

        setStored({ key, result });
      } catch {
        // Ignore
      }
    };

    void run();

    return () => {
      controller.abort();
    };
  }, [key]);

  return stored !== null && stored.key === key ? stored.result : null;
};
