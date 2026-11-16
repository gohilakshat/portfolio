import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, MapPin } from 'lucide-react';
import { Icon } from './ui';

const cardBase =
  'glow-border rounded-2xl border border-[var(--card-border)] bg-[var(--card)] transition-[border-color,box-shadow,transform] duration-300';

/** One entry on the vertical academic timeline. The rail and dot are positioned so their centres align at x = 20px. */
export function TimelineItem({ item, index }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      className="group relative pb-8 pl-14 last:pb-0"
      initial={{ opacity: 0, x: reduce ? 0 : -24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
    >
      <span
        className="absolute left-0 top-1 grid h-10 w-10 place-items-center rounded-full border border-[var(--card-border)] bg-[var(--card)] transition duration-300 group-hover:scale-110"
        style={{ color: 'var(--cyan)', boxShadow: '0 0 0 4px var(--sec-bg), 0 0 18px var(--glow)' }}
      >
        <Icon name={item.icon} size={18} />
      </span>
      <article className={`${cardBase} p-5 hover:-translate-y-1 sm:p-6`}>
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs" style={{ background: 'var(--glass-strong)', color: 'var(--cyan)' }}>
          <CalendarDays size={13} aria-hidden="true" />
          {item.year}
        </p>
        <h4 className="font-display text-lg font-semibold leading-snug sm:text-xl">{item.degree}</h4>
        <p className="mt-1 font-medium"><span className="gradient-text">{item.institute}</span></p>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={14} aria-hidden="true" />
          {item.location}
        </p>
        {item.score && (
          <p className="mt-3 inline-block rounded-full px-3 py-1 font-mono text-xs" style={{ border: '1px solid var(--card-border)' }}>{item.score}</p>
        )}
      </article>
    </motion.li>
  );
}
