import React, { useEffect, useRef, useState } from 'react';
import { Calendar, PartyPopper, X } from 'lucide-react';
import { computeNewYearCountdown } from '../../../utils/newYearHelper';
import { triggerNewYearConfetti } from './ConfettiCanvas';
import './NewYearCelebration.css';

export function NewYearCountdownBanner() {
  const [countdown, setCountdown] = useState(() => computeNewYearCountdown());
  const [dismissed, setDismissed] = useState(false);
  const celebratedMidnightRef = useRef(countdown.isNewYear);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = computeNewYearCountdown();
      setCountdown(next);
      if (next.isNewYear && !celebratedMidnightRef.current) {
        celebratedMidnightRef.current = true;
        triggerNewYearConfetti('grand');
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  if (dismissed) {
    return null;
  }

  return (
    <section
      className="ny-countdown-bar"
      aria-label="New Year 2027 countdown timer"
    >
      <div className="container ny-countdown-inner">
        <div className="ny-countdown-headline">
          <span className="ny-countdown-icon-box" aria-hidden="true">
            {countdown.isNewYear ? <PartyPopper size={16} /> : <Calendar size={16} />}
          </span>
          <div className="ny-countdown-copy">
            <strong>
              {countdown.isNewYear
                ? 'Happy New Year 2027!'
                : 'Happy New Year 2027'}
            </strong>
            <span className="ny-countdown-caption">
              {countdown.isNewYear
                ? 'Wishing every Coimbatore business a joyful and prosperous year ahead'
                : 'KovaiGrowth wishes Coimbatore businesses and families a prosperous 2027 ahead'}
            </span>
          </div>
        </div>

        <div className="ny-countdown-controls">
          {!countdown.isNewYear ? (
            <div className="ny-timer-grid" role="timer" aria-live="off">
              <div className="ny-timer-box">
                <span className="ny-timer-num">{countdown.days}</span>
                <span className="ny-timer-unit">Days</span>
              </div>
              <span className="ny-timer-sep" aria-hidden="true">:</span>
              <div className="ny-timer-box">
                <span className="ny-timer-num">{countdown.hours}</span>
                <span className="ny-timer-unit">Hours</span>
              </div>
              <span className="ny-timer-sep" aria-hidden="true">:</span>
              <div className="ny-timer-box">
                <span className="ny-timer-num">{countdown.minutes}</span>
                <span className="ny-timer-unit">Mins</span>
              </div>
              <span className="ny-timer-sep" aria-hidden="true">:</span>
              <div className="ny-timer-box ny-timer-box-sec">
                <span className="ny-timer-num">{countdown.seconds}</span>
                <span className="ny-timer-unit">Secs</span>
              </div>
            </div>
          ) : (
            <div className="ny-welcome-badge">
              Welcome 2027
            </div>
          )}

          <button
            type="button"
            className="ny-celebrate-btn"
            onClick={() => triggerNewYearConfetti('grand')}
            title="Launch New Year confetti celebration"
          >
            <PartyPopper size={14} aria-hidden="true" />
            <span>Celebrate</span>
          </button>

          <button
            type="button"
            className="ny-dismiss-btn"
            onClick={() => setDismissed(true)}
            aria-label="Hide New Year countdown banner"
            title="Close banner"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
