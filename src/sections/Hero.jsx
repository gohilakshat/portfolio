import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Download, FolderGit2, Mail, Bot } from 'lucide-react';
import { profile } from '../data/portfolio';
import { LinkButton } from '../components/ui';

const RobotScene = lazy(() => import('../three/RobotScene.jsx'));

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
        <Bot size={96} strokeWidth={1.2} style={{ color: 'var(--purple)' }} aria-hidden="true" />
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

function RobotStage() {
  const ref = useRef(null);
  const [mount, setMount] = useState(false);
  const [supported] = useState(webglOK);

  // Lazy-load the 3D bundle only once the stage is near the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setMount(true), io.disconnect()), { rootMargin: '200px' });
    ref.current && io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-[420px] w-full sm:h-[520px] lg:h-[640px]" role="img" aria-label="Interactive 3D black humanoid robot">
      <div className="absolute inset-8 rounded-full opacity-60 blur-3xl" style={{ background: 'radial-gradient(circle, var(--glow), transparent 65%)' }} aria-hidden="true" />
      {!supported ? <StaticFallback message="WebGL isn't available, showing a static view." /> : mount && (
        <SceneBoundary>
          <Suspense fallback={<StaticFallback message="Loading 3D robot..." />}>
            <RobotScene />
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
      gsap.from('[data-hero]', { y: 40, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.1 });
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
          <h1 data-hero className="mt-6 font-display text-5xl font-bold leading-[1.05] sm:text-6xl xl:text-7xl">
            I'm <span className="gradient-text">{profile.name}</span>
          </h1>
          <p data-hero className="mt-5 font-display text-lg sm:text-xl" style={{ color: 'var(--cyan)' }}>{profile.subtitle}</p>
          <p data-hero className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{profile.description}</p>
          <div data-hero className="mt-9 flex flex-wrap gap-3">
            <LinkButton href="#projects" variant="primary" icon={FolderGit2}>View Projects</LinkButton>
            <LinkButton href={profile.resumeUrl} icon={Download} download={profile.resumeFileName}>Download Resume</LinkButton>
            <LinkButton href="#contact" icon={Mail}>Contact Me</LinkButton>
          </div>
        </div>
        <RobotStage />
      </div>
    </section>
  );
}
