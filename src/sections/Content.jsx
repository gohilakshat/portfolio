import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { about, experience, skills } from '../data/portfolio';
import { Icon, Reveal, Section } from '../components/ui';

export function About() {
  return (
    <Section id="about" eyebrow="01 / About" title="About Me">
      <Reveal>
        <p className="mx-auto max-w-3xl text-center text-lg leading-relaxed text-muted">{about.text}</p>
      </Reveal>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {about.cards.map((c, i) => (
          <Reveal key={c.label} delay={i * 0.08}>
            <div className="glass glow-border h-full rounded-3xl p-6">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl" style={{ background: 'linear-gradient(135deg,var(--blue),var(--purple))', color: '#fff' }}>
                <Icon name={c.icon} size={20} />
              </div>
              <p className="font-mono text-xs uppercase tracking-widest text-muted">{c.label}</p>
              <p className="mt-1 font-display text-lg font-semibold">{c.value}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function Timeline({ items, icon: IconC, render }) {
  return (
    <ol className="relative mx-auto max-w-3xl border-l pl-8" style={{ borderColor: 'var(--border)' }}>
      {items.map((it, i) => (
        <li key={i} className="relative pb-10 last:pb-0">
          <span className="absolute -left-[51px] grid h-9 w-9 place-items-center rounded-full text-white" style={{ background: 'linear-gradient(135deg,var(--blue),var(--purple))', boxShadow: '0 0 20px var(--glow)' }}>
            <IconC size={16} aria-hidden="true" />
          </span>
          <Reveal delay={i * 0.08}>{render(it)}</Reveal>
        </li>
      ))}
    </ol>
  );
}

export function Experience() {
  return (
    <Section id="experience" eyebrow="02 / Experience" title="Work Experience">
      <Timeline
        items={experience}
        icon={Briefcase}
        render={(e) => (
          <div className="glass glow-border rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl font-semibold">{e.position}</h3>
              <span className="rounded-full px-3 py-1 font-mono text-xs" style={{ background: 'var(--glass-strong)', color: 'var(--cyan)' }}>
                {e.period}
              </span>
            </div>
            <p className="gradient-text mt-1 inline-block font-medium">{e.company}</p>
            <ul className="mt-5 sm:columns-2 sm:gap-x-8">
              {e.responsibilities.map((r) => (
                <li key={r} className="mb-2.5 flex break-inside-avoid gap-2.5 text-sm text-muted">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: 'var(--purple)' }} aria-hidden="true" />{r}
                </li>
              ))}
            </ul>
          </div>
        )}
      />
    </Section>
  );
}

export function Skills() {
  return (
    <Section id="skills" eyebrow="04 / Skills" title="Technical Skills">
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {skills.map((s, i) => (
          <motion.li
            key={s.name}
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ delay: (i % 5) * 0.06, type: 'spring', stiffness: 200, damping: 18 }}
            whileHover={{ y: -6 }}
            className="glass glow-border group flex flex-col items-center gap-3 rounded-3xl p-6 text-center"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl transition group-hover:scale-110" style={{ background: 'var(--glass-strong)', color: 'var(--cyan)', boxShadow: '0 0 24px var(--glow)' }}>
              <Icon name={s.icon} size={22} />
            </span>
            <span className="font-display text-sm font-medium">{s.name}</span>
          </motion.li>
        ))}
      </ul>
    </Section>
  );
}
