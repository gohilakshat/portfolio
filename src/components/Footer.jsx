import { profile } from '../data/portfolio';

export default function Footer() {
  return (
    <footer className="border-t px-5 py-16 sm:px-8" style={{ borderColor: 'var(--border)' }}>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 text-center">
        <a href="#top" className="font-display text-4xl font-bold" aria-label="Back to top">
          <span className="gradient-text">{profile.initials}</span>
        </a>
        <p className="font-mono text-sm text-muted">
          &copy; {new Date().getFullYear()} {profile.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
