import { useState } from 'react';
import type { SyntheticEvent } from 'react';

export const useImageReady = (src: string) => {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const onLoad = async (event: SyntheticEvent<HTMLImageElement>) => {
    await event.currentTarget.decode().catch(() => null);
    setLoadedSrc(src);
  };

  const onError = () => {
    setFailedSrc(src);
  };

  return { ready: loadedSrc === src, failed: failedSrc === src, onLoad, onError };
};
