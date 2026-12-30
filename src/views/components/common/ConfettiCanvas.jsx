import React, { useEffect, useRef } from 'react';

const CONFETTI_EVENT = 'kg:launch-confetti';
const CONFETTI_COLORS = ['#FFC93C', '#004AAD', '#FFFFFF', '#E31E24', '#38BDF8', '#FDE047'];

export function triggerNewYearConfetti(intensity = 'normal') {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CONFETTI_EVENT, { detail: { intensity } }));
  }
}

function createParticle(width, originX, originY, spreadMultiplier = 1) {
  const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.45 * spreadMultiplier;
  const speed = (6.5 + Math.random() * 8.5) * spreadMultiplier;
  return {
    x: originX + (Math.random() - 0.5) * 120,
    y: originY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - Math.random() * 3,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.22,
    tilt: Math.random() * Math.PI,
    tiltSpeed: 0.05 + Math.random() * 0.07,
    alpha: 1,
    shape: Math.random() > 0.25 ? 'rect' : 'circle',
    gravity: 0.19 + Math.random() * 0.08,
    drag: 0.988,
    viewWidth: width
  };
}

export function ConfettiCanvas() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const active = [];
      for (let i = 0; i < particlesRef.current.length; i += 1) {
        const p = particlesRef.current[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx + Math.sin(p.tilt) * 0.65;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.tilt += p.tiltSpeed;

        if (p.y > h * 0.78) {
          p.alpha = Math.max(0, p.alpha - 0.032);
        }

        if (p.alpha > 0.02 && p.y < h + 40) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tilt))));
          ctx.fillStyle = p.color;
          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
          active.push(p);
        }
      }

      particlesRef.current = active;
      if (active.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, w, h);
      }
    };

    const handleLaunch = (event) => {
      const intensity = event?.detail?.intensity || 'normal';
      const w = window.innerWidth;
      const h = window.innerHeight;
      const count = intensity === 'grand' ? 115 : 70;
      const perSide = Math.floor(count / 3);

      for (let i = 0; i < perSide; i += 1) {
        particlesRef.current.push(createParticle(w, w * 0.2, h * 0.38, 1.05));
        particlesRef.current.push(createParticle(w, w * 0.5, h * 0.28, 1.15));
        particlesRef.current.push(createParticle(w, w * 0.8, h * 0.38, 1.05));
      }

      if (particlesRef.current.length > 260) {
        particlesRef.current = particlesRef.current.slice(-260);
      }

      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener(CONFETTI_EVENT, handleLaunch);
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener(CONFETTI_EVENT, handleLaunch);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1550
      }}
    />
  );
}
