import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Hero from './sections/Hero';
import { About, Experience, Skills } from './sections/Content';
import Projects from './sections/Projects';
import EducationAchievements from './sections/EducationAchievements';
import Contact from './sections/Contact';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const { theme, toggle } = useTheme();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black">Skip to content</a>
      <Navbar theme={theme} onToggleTheme={toggle} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <EducationAchievements />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
