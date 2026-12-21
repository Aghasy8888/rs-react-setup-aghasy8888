import { useState } from 'react';

export const useImageReady = (src: string) => {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [retrySrc, setRetrySrc] = useState<string | null>(null);
  const retried = retrySrc === src;

  const onLoad = () => {
    setLoadedSrc(src);
  };

  const onError = () => {
    if (!retried) {
      setRetrySrc(src);
    }
  };

  return {
    imageKey: retried ? `${src}-retry` : src,
    ready: loadedSrc === src,
    onLoad,
    onError,
  };
};
