import { projects } from '../data/projects';
import ProjectCard from '../components/ProjectCard';
import { Section } from '../components/ui';

// Column spans per project, in the order of data/projects.js: [CRM, E-Commerce, Quizor, Expense, Weather, Calculator]
// lg (6 cols): 4+2 / 4+2 / 3+3.  md (2 cols): 2 / 1+1 / 1+1 / 2.
const SPANS = [
  'md:col-span-2 lg:col-span-4',
  'lg:col-span-2',
  'lg:col-span-4',
  'lg:col-span-2',
  'lg:col-span-3',
  'md:col-span-2 lg:col-span-3',
];

export default function Projects() {
  return (
    <Section id="projects" eyebrow="03 / Projects" title="Featured Projects">
      <ul className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-6 md:grid-cols-2 lg:grid-cols-6">
        {projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} className={SPANS[i] ?? ''} />)}
      </ul>
    </Section>
  );
}
