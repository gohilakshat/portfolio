/**
 * Single source of truth for all content. Edit this file only.
 * Empty strings are intentional: nothing is invented. Empty links are rendered as disabled.
 */
export const profile = {
  name: 'Akshat Gohil',
  initials: 'AG',
  badge: 'WELCOME TO MY DIGITAL PORTFOLIO',
  subtitle: 'Flutter Developer | Mobile Application Developer',
  description:
    'Building beautiful, scalable, and high-performance mobile applications with Flutter, Dart, and modern technologies.',
  resumeUrl: '/resume.pdf',
  resumeFileName: 'Akshat_Gohil_Resume.pdf',
};

export const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export const about = {
  text: "I'm Akshat Gohil, a passionate Flutter Developer focused on creating modern, responsive, and user-friendly mobile applications. I enjoy solving problems, learning new technologies, and building real-world applications.",
  cards: [
    { icon: 'code', label: 'Role', value: 'Flutter Developer' },
    { icon: 'clock', label: 'Experience', value: '1 Year' },
    { icon: 'map', label: 'Location', value: 'Vadodara, Gujarat, India' },
    { icon: 'smartphone', label: 'Focus', value: 'Mobile Application Development' },
  ],
};

/** Newest first. Dates and bullets come from the resume (public/resume.pdf). */
export const experience = [
  {
    company: 'PTN Events',
    position: 'Flutter Developer',
    period: 'June 2025 - Present',
    responsibilities: [
      'Developed a production-ready Flutter CRM application.',
      'Implemented Firebase Authentication, Cloud Firestore, Push Notifications and REST APIs.',
      'Built reusable UI components using Material Design 3.',
      'Integrated secure JWT authentication and backend APIs.',
      'Improved application performance and fixed UI issues.',
    ],
  },
  {
    company: 'TechForGig Global',
    position: 'Android Developer',
    period: 'December 2024 - April 2025',
    responsibilities: [
      'Developed Flutter applications using Dart.',
      'Worked with Firebase, REST APIs and Provider state management.',
      'Built responsive UI for Android applications.',
    ],
  },
];

/** No proficiency percentages were provided, so skills are shown as cards without levels. */
export const skills = [
  { name: 'Flutter', icon: 'smartphone' },
  { name: 'Dart', icon: 'code' },
  { name: 'Firebase', icon: 'flame' },
  { name: 'REST API', icon: 'plug' },
  { name: 'Android Development', icon: 'bot' },
  { name: 'Git & GitHub', icon: 'git' },
  { name: 'Provider', icon: 'layers' },
  { name: 'GetX', icon: 'zap' },
  { name: 'SQLite', icon: 'database' },
  { name: 'JSON', icon: 'braces' },
];

export { contactConfig as contact } from '../config/contact';
