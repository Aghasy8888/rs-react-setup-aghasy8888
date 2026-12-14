import { useEffect, useRef, useState } from 'react';
import { readStorage, writeStorage } from '../helpers';

interface StorageValue<T> {
  current: T;
}

export const useLocalStorage = <T>(
  key: string,
  valueRef: StorageValue<T>,
  fallback: T,
  isValue: (data: unknown) => data is T,
  normalize: (value: T) => T,
): T => {
  const [stored] = useState(() => readStorage(key, fallback, isValue, normalize));
  const skipFirst = useRef(true);
  const written = useRef<string | null>(null);

  useEffect(() => {
    let serialized: string;
    try {
      serialized = JSON.stringify(normalize(valueRef.current));
    } catch {
      return;
    }

    if (skipFirst.current) {
      skipFirst.current = false;
      written.current = serialized;

      return;
    }

    if (serialized === written.current) {
      return;
    }

    written.current = serialized;
    writeStorage(key, serialized);
  });

  return stored;
};
