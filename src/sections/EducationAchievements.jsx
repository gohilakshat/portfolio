import { motion, useReducedMotion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { educationTimeline } from '../data/education';
import { TimelineItem } from '../components/EducationCards';
import { Reveal } from '../components/ui';

function ColumnHeading({ id, icon: I, children }) {
  return (
    <div className="mb-8 flex items-center gap-3">
      <span className="grid h-11 w-11 place-items-center rounded-xl text-white" style={{ background: 'linear-gradient(135deg, var(--blue), var(--purple))', boxShadow: '0 0 24px var(--glow)' }}>
        <I size={20} aria-hidden="true" />
      </span>
      <h3 id={id} className="font-display text-2xl font-semibold">{children}</h3>
    </div>
  );
}

export default function EducationAchievements() {
  const reduce = useReducedMotion();
  return (
    <section id="education" aria-labelledby="education-title" className="relative px-5 py-24 sm:px-8 lg:py-32" style={{ background: 'var(--sec-bg)' }}>
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-14 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em]" style={{ color: 'var(--cyan)' }}>05 / Education</p>
          <h2 id="education-title" className="font-display text-4xl font-bold sm:text-5xl">
            My <span className="gradient-text">Education</span>
          </h2>
        </Reveal>

        <div className="mx-auto max-w-3xl">
          {/* Academic Journey */}
          <div>
            <Reveal><ColumnHeading id="academic-title" icon={GraduationCap}>Academic Journey</ColumnHeading></Reveal>
            <div className="relative">
              {/* timeline rail: draws downwards when scrolled into view */}
              <motion.span
                aria-hidden="true"
                className="absolute bottom-3 left-5 top-3 w-px origin-top -translate-x-1/2"
                style={{ background: 'linear-gradient(to bottom, var(--blue), var(--purple), transparent)' }}
                initial={{ scaleY: reduce ? 1 : 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              />
              <ol aria-labelledby="academic-title" className="relative">
                {educationTimeline.map((item, i) => <TimelineItem key={item.id} item={item} index={i} />)}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
