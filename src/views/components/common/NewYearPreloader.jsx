import React, { useEffect, useState } from 'react';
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

export function NewYearPreloader() {
  const [phase, setPhase] = useState(() => {
    // Skip SSR output and skip if index.html boot loader already handles the sequence
    if (typeof window === 'undefined') return 'idle';
    if (window.__kgBootPreloaderHandled || preloaderCompletedInMemory || isAuthCallbackLocation()) {
      return 'done';
    }
    return 'showing';
  }); // 'idle' | 'showing' | 'exiting' | 'done'
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    if (window.__kgBootPreloaderHandled || preloaderCompletedInMemory || isAuthCallbackLocation()) {
      preloaderCompletedInMemory = true;
      setPhase('done');
      return undefined;
    }

    setPhase('showing');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const minDuration = reducedMotion ? 450 : 2600;
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let ready = typeof document !== 'undefined' ? document.readyState === 'complete' : true;
    let rafId = null;
    let exitTimer = null;
    let doneTimer = null;
    let readyTimer = null;

    const handleLoad = () => {
      ready = true;
    };
    window.addEventListener('load', handleLoad);
    readyTimer = window.setTimeout(() => {
      ready = true;
    }, 8000);

    const frame = (now) => {
      const elapsed = now - start;
      const next = Math.min(ready ? 100 : 95, Math.floor((elapsed / minDuration) * 100));
      setProgress(next);

      if (next >= 100) {
        preloaderCompletedInMemory = true;
        exitTimer = window.setTimeout(() => {
          setPhase('exiting');
          triggerNewYearConfetti('grand');
          doneTimer = window.setTimeout(() => {
            setPhase('done');
          }, reducedMotion ? 60 : 620);
        }, reducedMotion ? 80 : 350);
        return;
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('load', handleLoad);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (readyTimer) window.clearTimeout(readyTimer);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, []);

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
