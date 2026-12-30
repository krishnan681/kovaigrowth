import React, { useEffect, useRef, useState } from 'react';
import kovaiGrowthLogoImg from '../../../assets/images/kovai-growth-logo.jpg';
import { triggerNewYearConfetti } from './ConfettiCanvas';
import './NewYearPreloader.css';

let preloaderCompletedInMemory = false;

function isAuthCallbackLocation() {
  if (typeof window === 'undefined') return false;
  const search = String(window.location.search || '');
  const hash = String(window.location.hash || '');
  const pathname = String(window.location.pathname || '');
  return (
    pathname === '/onboarding' ||
    pathname === '/auth/callback' ||
    search.includes('code=') ||
    hash.includes('access_token=')
  );
}

function getStageMessage(p) {
  if (p < 35) return 'Discover local businesses';
  if (p < 70) return 'Connect with opportunities';
  if (p < 100) return 'Power your growth';
  return 'Welcome to Ko-Y Growth';
}

export function NewYearPreloader({ onFinish }) {
  const [phase, setPhase] = useState(() => {
    if (typeof window === 'undefined') return 'idle';
    if (preloaderCompletedInMemory || isAuthCallbackLocation()) {
      return 'done';
    }
    return 'showing';
  }); // 'idle' | 'showing' | 'exiting' | 'done'
  const [progress, setProgress] = useState(0);
  const notifiedFinishRef = useRef(false);

  useEffect(() => {
    if (phase === 'done' && !notifiedFinishRef.current) {
      notifiedFinishRef.current = true;
      onFinish?.();
    }
  }, [phase, onFinish]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    if (preloaderCompletedInMemory || isAuthCallbackLocation()) {
      preloaderCompletedInMemory = true;
      setPhase('done');
      return undefined;
    }

    setPhase('showing');
    const reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const duration = reducedMotion ? 350 : 2000;
    const start = Date.now();
    let finished = false;
    let tickId = null;
    let holdTimer = null;

    const finishNow = (immediate = false) => {
      if (finished) return;
      finished = true;
      preloaderCompletedInMemory = true;
      if (tickId) {
        window.clearInterval(tickId);
        tickId = null;
      }
      setProgress(100);
      const triggerExit = () => {
        setPhase('exiting');
        triggerNewYearConfetti('grand');
      };
      if (immediate || reducedMotion) {
        triggerExit();
      } else {
        holdTimer = window.setTimeout(triggerExit, 260);
      }
    };

    tickId = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const next = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(next);
      if (next >= 100) {
        finishNow(false);
      }
    }, 32);

    const failsafeTimer = window.setTimeout(() => finishNow(true), 2900);

    return () => {
      if (tickId) window.clearInterval(tickId);
      window.clearTimeout(failsafeTimer);
      if (holdTimer) window.clearTimeout(holdTimer);
    };
  }, []);

  // Unconditionally remove overlay after fade-out even if transitionend or previous timers were interrupted
  useEffect(() => {
    if (phase !== 'exiting' || typeof window === 'undefined') return undefined;
    const reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const removeTimer = window.setTimeout(() => {
      preloaderCompletedInMemory = true;
      setPhase('done');
    }, reducedMotion ? 80 : 480);
    return () => window.clearTimeout(removeTimer);
  }, [phase]);

  const handleSkip = () => {
    preloaderCompletedInMemory = true;
    setProgress(100);
    setPhase('exiting');
    triggerNewYearConfetti('normal');
  };

  if (phase === 'idle' || phase === 'done') {
    return null;
  }

  return (
    <div
      className={`ny-preloader kg-loader ${phase === 'exiting' ? 'done' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Ko-Y Growth"
    >
      <button
        type="button"
        className="kg-skip"
        onClick={handleSkip}
        aria-label="Skip preloader"
      >
        Skip
      </button>
      <div className="kg-stage">
        <div className="kg-orbit" aria-hidden="true">
          <div className="kg-ring" />
          <div className="kg-ring" />
          <div className="kg-ring" />
          <div className="kg-core">
            <img src={kovaiGrowthLogoImg} alt="Ko-Y Growth" />
          </div>
        </div>
        <div className="kg-count">
          <b>{progress}</b>
          <span>%</span>
        </div>
        <div className="kg-track" aria-hidden="true">
          <div className="kg-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="kg-message">{getStageMessage(progress)}</div>
      </div>
      <div className="kg-brand">COIMBATORE | CONNECTED</div>
    </div>
  );
}
