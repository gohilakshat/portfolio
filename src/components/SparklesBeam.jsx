import { useEffect, useRef } from 'react';

/** Glowing gradient beam with twinkling star particles fading out beneath it. */
export default function SparklesBeam({ count = 140, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.2 + 0.3,
      vx: (Math.random() - 0.5) * 0.00008,
      vy: (Math.random() - 0.5) * 0.00008,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.8,
    }));

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!reduce) {
          s.x = (s.x + s.vx + 1) % 1;
          s.y = (s.y + s.vy + 1) % 1;
        }
        const a = 0.15 + 0.85 * (0.5 + 0.5 * Math.sin(s.phase + (t / 1000) * s.speed));
        ctx.globalAlpha = a;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [count]);

  const mask = 'radial-gradient(ellipse 50% 100% at 50% 0%, #000 20%, transparent 75%)';
  return (
    <div className={`relative h-28 w-full max-w-xl ${className}`} aria-hidden="true">
      <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
      <div className="absolute left-[10%] right-[10%] top-0 h-[5px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent blur-sm" />
      <div className="absolute left-[25%] right-[25%] top-0 h-px bg-gradient-to-r from-transparent via-sky-400 to-transparent" />
      <div className="absolute left-[25%] right-[25%] top-0 h-[3px] bg-gradient-to-r from-transparent via-sky-400 to-transparent blur-sm" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" style={{ maskImage: mask, WebkitMaskImage: mask }} />
    </div>
  );
}
