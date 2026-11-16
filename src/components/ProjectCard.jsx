import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ExternalLink, Folder, Github, Sparkles } from 'lucide-react';
import { contactConfig } from '../config/contact';

/** Round icon-only link used for GitHub / Live Demo. */
function IconLink({ href, label, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (opens in a new tab)`}
      title={label}
      className="grid h-10 w-10 place-items-center rounded-full text-muted transition duration-200 hover:scale-110 hover:bg-[var(--glass-strong)] hover:text-[var(--text)]"
    >
      {children}
    </a>
  );
}

export default function ProjectCard({ project, index, className = '' }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const panelId = useId();
  const { name, description, tech, details, github, demo, featured } = project;

  // Repo URLs were not provided: fall back to the GitHub profile instead of inventing a repo link.
  const repoUrl = github || contactConfig.github;
  const repoLabel = github ? `${name} on GitHub` : 'GitHub profile';

  return (
    <motion.li
      initial={{ opacity: 0, y: reduce ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {/* featured cards get a 1px gradient frame */}
      <div className={`h-full rounded-[28px] ${featured ? 'p-px' : ''}`} style={featured ? { background: 'linear-gradient(135deg, var(--blue), var(--purple) 50%, var(--cyan))' } : undefined}>
        <article
          className={`glow-border group relative flex h-full flex-col overflow-hidden rounded-[27px] border bg-[var(--card)] p-6 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1.5 sm:p-8 ${featured ? 'border-transparent' : 'border-[var(--card-border)]'}`}
        >
          {/* soft gradient glow in the corner */}
          <div aria-hidden="true" className={`pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl transition-opacity duration-500 ${featured ? 'opacity-30' : 'opacity-0 group-hover:opacity-25'}`} style={{ background: 'radial-gradient(circle, var(--purple), transparent 70%)' }} />

          <div className="relative flex items-start justify-between gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl transition duration-300 group-hover:scale-105 group-hover:-rotate-3" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,.18), rgba(168,85,247,.18))', color: 'var(--cyan)' }}>
              <Folder size={22} aria-hidden="true" />
            </span>
            <div className="flex items-center gap-1">
              {featured && (
                <span className="mr-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-wider" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,.2), rgba(168,85,247,.2))', color: 'var(--cyan)' }}>
                  <Sparkles size={12} aria-hidden="true" /> Featured
                </span>
              )}
              {repoUrl && <IconLink href={repoUrl} label={repoLabel}><Github size={19} aria-hidden="true" /></IconLink>}
              {demo && <IconLink href={demo} label={`${name} live demo`}><ExternalLink size={19} aria-hidden="true" /></IconLink>}
            </div>
          </div>

          <h3 className={`relative mt-6 font-display font-bold leading-tight ${featured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>{name}</h3>
          <p className="relative mt-3 flex-1 text-sm leading-relaxed text-muted sm:text-base">{description}</p>

          <ul className="relative mt-5 flex flex-wrap gap-2" aria-label="Technologies used">
            {tech.map((t) => (
              <li key={t} className="rounded-full border border-[var(--card-border)] px-3 py-1 font-mono text-xs" style={{ background: 'var(--glass)' }}>{t}</li>
            ))}
          </ul>

          <div className="relative mt-6 border-t border-[var(--card-border)] pt-4">
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls={panelId}
              className="flex w-full items-center justify-between rounded-lg py-1 text-sm font-medium text-muted transition-colors hover:text-[var(--text)]"
            >
              <span>{open ? 'Hide details' : 'View details'}</span>
              <ChevronDown size={18} aria-hidden="true" className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} style={{ color: 'var(--cyan)' }} />
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-label={`${name} details`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <ul className="grid gap-2.5 pt-3">
                    {details.map((d) => (
                      <li key={d} className="flex gap-2.5 text-sm text-muted">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: 'linear-gradient(135deg, var(--blue), var(--purple))' }} aria-hidden="true" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </article>
      </div>
    </motion.li>
  );
}
