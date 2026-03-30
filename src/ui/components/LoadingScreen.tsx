import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameEvent } from '../hooks/useGameEvents';

type LoadState = 'loading' | 'complete' | 'error';

const LOADING_TIMEOUT_MS = 30_000;

export function LoadingScreen() {
  const [state, setState] = useState<LoadState>('loading');
  const [percent, setPercent] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 30s timeout → error
  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setState(prev => prev === 'loading' ? 'error' : prev);
    }, LOADING_TIMEOUT_MS);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useGameEvent<{ percent: number }>('loading:progress', useCallback(({ percent: p }) => {
    setPercent(p);
  }, []));

  useGameEvent<void>('loading:complete', useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setPercent(100);
    setState('complete');
    setFadeOut(true);
  }, []));

  useGameEvent<{ message: string }>('loading:error', useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setState('error');
  }, []));

  if (state === 'error') {
    return (
      <div className="loading-screen">
        <div className="loading-error">加载失败</div>
        <button
          className="retry-button hud-interactive"
          onClick={() => window.location.reload()}
        >
          重新加载
        </button>
      </div>
    );
  }

  return (
    <div className={`loading-screen${fadeOut ? ' fade-out' : ''}`}>
      <div className="loading-title pixel-text">Far10&apos;s Pixel World</div>
      <div className="loading-bar-outer">
        <div className="loading-bar-inner" style={{ width: `${percent}%` }} />
      </div>
      <div className="loading-percent pixel-text">{percent}%</div>
    </div>
  );
}
