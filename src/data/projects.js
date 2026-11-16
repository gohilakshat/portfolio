/**
 * Project content. Edit this file only.
 *
 * Source of truth per project:
 *  - CRM and Weather: described in the resume (public/resume.pdf).
 *  - E-Commerce, Expense Tracker, Scientific Calculator: only the title and tech stack were provided,
 *    so their text stays deliberately generic. Replace it with your real scope and role.
 *
 * Links: `github` / `demo` take a full https:// URL. Repository and demo URLs were not provided, so none
 * are invented. While `github` is empty the GitHub icon links to your GitHub profile instead
 * (see ProjectCard). An empty `demo` hides the Live Demo icon.
 */
export const projects = [
  {
    id: 'crm',
    featured: true,
    name: 'CRM Mobile Application',
    description:
      'A production-ready Flutter CRM application built at PTN Events, with secure authentication, real-time data and push notifications.',
    tech: ['Flutter', 'Dart', 'REST API', 'Firebase'],
    details: [
      'Firebase Authentication, Cloud Firestore and push notifications',
      'REST API integration with secure JWT authentication',
      'Reusable UI components following Material Design 3',
      'Performance improvements and UI issue fixes',
    ],
    github: '',
    demo: '',
  },
  {
    id: 'shop',
    name: 'E-Commerce Application',
    description: 'A Flutter shopping application backed by Firebase, with payment integration.',
    tech: ['Flutter', 'Firebase', 'Payment Integration'],
    details: ['Flutter front end with a Firebase backend', 'Payment gateway integration'],
    github: '',
    demo: '',
  },
  {
    id: 'quizor',
    featured: true,
    name: 'Quizor App',
    description:
      'A premium cross-platform quiz application with authentication, daily challenges, leaderboards and live battles.',
    tech: ['Flutter', 'Firebase', 'Riverpod', 'Cloud Firestore'],
    details: [
      'Authentication, daily challenges, leaderboards and live battle functionality',
      'Riverpod state management',
      'Cloud Firestore for real-time data synchronisation',
      'Responsive Material Design 3 UI',
    ],
    github: '',
    demo: '',
  },
  {
    id: 'expense',
    name: 'Expense Tracker Application',
    description: 'A Flutter app for tracking expenses, with local SQLite storage and charts.',
    tech: ['Flutter', 'SQLite', 'Charts'],
    details: ['Local data storage with SQLite', 'Charts to visualise spending'],
    github: '',
    demo: '',
  },
  {
    id: 'weather',
    name: 'Weather Application',
    description: 'A real-time weather app with location-based forecasts from the OpenWeather REST API.',
    tech: ['Flutter', 'REST API', 'Provider'],
    details: [
      'Location-based forecasts via the OpenWeather API',
      'Responsive UI with Provider state management',
      'Efficient caching, loading states and robust error handling',
    ],
    github: '',
    demo: '',
  },
  {
    id: 'calc',
    name: 'Scientific Calculator',
    description: 'A scientific calculator built with Flutter and Dart.',
    tech: ['Flutter', 'Dart'],
    details: ['Built with Flutter and Dart'],
    github: '',
    demo: '',
  },
];
