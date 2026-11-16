import { motion } from 'framer-motion';
import {
  Code2, Clock, MapPin, Smartphone, Flame, Plug, Bot, GitBranch, Layers, Zap, Database, Braces,
  GraduationCap, School, Briefcase, Gamepad2, CloudSun, TrendingUp, Award,
} from 'lucide-react';

export const ICONS = {
  code: Code2, clock: Clock, map: MapPin, smartphone: Smartphone, flame: Flame, plug: Plug,
  bot: Bot, git: GitBranch, layers: Layers, zap: Zap, database: Database, braces: Braces,
  graduation: GraduationCap, school: School, briefcase: Briefcase, gamepad: Gamepad2, cloud: CloudSun, trending: TrendingUp, award: Award,
};
export function Icon({ name, ...props }) {
  const C = ICONS[name] || Code2;
  return <C aria-hidden="true" {...props} />;
}

export function Reveal({ children, delay = 0, y = 28, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Section({ id, eyebrow, title, children }) {
  return (
    <section id={id} className="relative px-5 py-24 sm:px-8 lg:py-32" aria-labelledby={`${id}-title`}>
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-14 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em]" style={{ color: 'var(--cyan)' }}>{eyebrow}</p>
          <h2 id={`${id}-title`} className="font-display text-4xl font-bold sm:text-5xl">
            {title.split(' ').slice(0, -1).join(' ')} <span className="gradient-text">{title.split(' ').slice(-1)}</span>
          </h2>
        </Reveal>
        {children}
      </div>
    </section>
  );
}

/** Link-style button; renders a disabled button when href is empty (no invented links). */
export function LinkButton({ href, variant = 'glass', icon: IconC, children, ...rest }) {
  const cls = `btn btn-${variant}`;
  if (!href) {
    return (
      <span className={cls} aria-disabled="true" title="Not added yet">
        {IconC && <IconC size={16} aria-hidden="true" />}{children}
      </span>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a className={cls} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {IconC && <IconC size={16} aria-hidden="true" />}{children}
    </a>
  );
}
