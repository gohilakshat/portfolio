import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Download, FolderGit2, Mail, Smartphone } from 'lucide-react';
import { profile } from '../data/portfolio';
import { LinkButton } from '../components/ui';
import SparklesBeam from '../components/SparklesBeam';

const PhoneScene = lazy(() => import('../three/PhoneScene.jsx'));

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

/** Static, non-3D fallback shown while loading, on error, or without WebGL. */
function StaticFallback({ message }) {
  return (
    <div className="grid h-full w-full place-items-center">
      <div className="relative grid h-56 w-56 place-items-center rounded-full glass" style={{ boxShadow: '0 0 80px var(--glow)' }}>
        <Smartphone size={96} strokeWidth={1.2} style={{ color: 'var(--cyan)' }} aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm text-muted" role="status">{message}</p>
    </div>
  );
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <StaticFallback message="3D view unavailable on this device." /> : this.props.children; }
}

function AppStage() {
  const ref = useRef(null);
  const [mount, setMount] = useState(false);
  const [supported] = useState(webglOK);
  const [visible, setVisible] = useState(true);

  // Lazy-load the 3D bundle near the viewport, and pause rendering whenever the stage is off-screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting) setMount(true);
    }, { rootMargin: '200px' });
    ref.current && io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-[420px] w-full sm:h-[520px] lg:h-[640px]" role="img" aria-label="Interactive 3D Flutter mobile app composition: a floating smartphone with app UI, Flutter logo, widgets, code and API cards">
      <div className="absolute inset-8 rounded-full opacity-60 blur-3xl" style={{ background: 'radial-gradient(circle, var(--glow), transparent 65%)' }} aria-hidden="true" />
      {!supported ? <StaticFallback message="WebGL isn't available, showing a static view." /> : mount && (
        <SceneBoundary>
          <Suspense fallback={<StaticFallback message="Loading 3D app preview..." />}>
            <PhoneScene active={visible} />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}

export default function Hero() {
  const root = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) return;
      gsap.from('[data-hero]', { y: 40, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.1 });

      // Headline: "I'm" letters pop in, then the name is wiped in with a blur-to-sharp reveal and a glow pulse.
      const tl = gsap.timeline({ delay: 0.5 });
      tl.from('[data-intro-char]', { y: 50, rotateX: -90, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(2)', transformOrigin: '50% 100%' })
        .fromTo('[data-name]',
          { clipPath: 'inset(0 100% 0 0)', filter: 'blur(14px)', x: -24 },
          { clipPath: 'inset(0 0% 0 0)', filter: 'blur(0px)', x: 0, duration: 1.1, ease: 'power3.out' }, '-=0.2')
        .to('[data-name-wrap]', { filter: 'drop-shadow(0 0 22px rgba(139,92,246,0.75))', duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, '-=0.3')
        .to('[data-name-wrap]', { filter: 'drop-shadow(0 0 10px rgba(56,189,248,0.35))', duration: 2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={root} className="relative flex min-h-screen items-center overflow-hidden px-5 pb-16 pt-28 sm:px-8">
      <div className="grid-bg absolute inset-0" aria-hidden="true" />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-6 lg:grid-cols-2">
        <div>
          <span data-hero className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.2em] sm:text-xs">
            <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: 'var(--cyan)', boxShadow: '0 0 10px var(--cyan)' }} aria-hidden="true" />
            {profile.badge}
          </span>
          <h1 aria-label={`Hi, I'm ${profile.name}`} className="mt-6 font-display text-5xl font-bold leading-[1.05] sm:text-6xl xl:text-7xl" style={{ perspective: 600 }}>
            <span aria-hidden="true">
              {"Hi, I'm".split('').map((c, i) => (
                <span key={i} data-intro-char className="inline-block">{c === ' ' ? ' ' : c}</span>
              ))}{' '}
              <span data-name-wrap className="inline-block">
                <span data-name className="gradient-text inline-block">{profile.name}</span>
              </span>
            </span>
          </h1>
          <SparklesBeam className="-mb-12 mt-2" />
          <p data-hero className="mt-5 font-display text-lg sm:text-xl" style={{ color: 'var(--cyan)' }}>{profile.subtitle}</p>
          <p data-hero className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{profile.description}</p>
          <div data-hero className="mt-9 flex flex-wrap gap-3">
            <LinkButton href="#projects" variant="primary" icon={FolderGit2}>View Projects</LinkButton>
            <LinkButton href={profile.resumeUrl} icon={Download} download={profile.resumeFileName}>Download Resume</LinkButton>
            <LinkButton href="#contact" icon={Mail}>Contact Me</LinkButton>
          </div>
        </div>
        <AppStage />
      </div>
    </section>
  );
}
