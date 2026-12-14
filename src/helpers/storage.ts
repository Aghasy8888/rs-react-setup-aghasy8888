export const removeStorage = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore.
  }
};

export const readStorage = <T>(
  key: string,
  fallback: T,
  isValue: (data: unknown) => data is T,
  normalize: (value: T) => T,
): T => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }

    const data: unknown = JSON.parse(raw);
    if (!isValue(data)) {
      removeStorage(key);

      return fallback;
    }

    return normalize(data);
  } catch {
    removeStorage(key);

    return fallback;
  }
};

export const writeStorage = (key: string, serialized: string) => {
  try {
    localStorage.setItem(key, serialized);
  } catch {
    // Ignore.
  }
};
