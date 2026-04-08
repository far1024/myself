import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameEvent } from '../hooks/useGameEvents';

type LoadState = 'loading' | 'ready' | 'entering' | 'error';

const LOADING_TIMEOUT_MS = 30_000;

export function LoadingScreen({ onEnter }: { onEnter: () => void }) {
  const [state, setState] = useState<LoadState>('loading');
  const [percent, setPercent] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    setState('ready');
  }, []));

  useGameEvent<{ message: string }>('loading:error', useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setState('error');
  }, []));

  // When ready, wait for any click or keypress to enter game
  useEffect(() => {
    if (state !== 'ready') return;

    const handleInteraction = () => {
      setState('entering');
      setFadeOut(true);
      setTimeout(() => onEnter(), 500);
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [state, onEnter]);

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
    <div
      className={`loading-screen${fadeOut ? ' fade-out' : ''}`}
      style={{
        backgroundImage: 'url(/assets/ui/loading-bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        imageRendering: 'pixelated',
      }}
    >
      {state === 'loading' && (
        <div style={{
          position: 'absolute',
          bottom: 80,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <div className="loading-bar-outer" style={{ width: 400 }}>
            <div className="loading-bar-inner" style={{ width: `${percent}%` }} />
          </div>
          <div className="loading-percent pixel-text" style={{ marginTop: 8 }}>{percent}%</div>
        </div>
      )}
    </div>
  );
}
