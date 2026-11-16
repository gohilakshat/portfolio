/**
 * Education content, sourced from Akshat's resume (public/resume.pdf).
 * Only facts that appear in the resume are listed. Nothing is invented.
 *
 * To add more:
 *  - `score` (percentage / CGPA) is optional on an education entry: add it only when you have it,
 *    e.g. score: 'CGPA 8.2'. It is hidden while undefined.
 * `icon` values are keys of ICONS in src/components/ui.jsx.
 */

/** Newest first. */
export const educationTimeline = [
  {
    id: 'btech',
    icon: 'graduation',
    degree: 'Bachelor of Technology (B.Tech) in Computer Science and Engineering',
    institute: 'Parul University',
    location: 'Vadodara, Gujarat',
    year: '2021 - 2024',
    // score: 'CGPA ...',   // add only if you want to show it
  },
  {
    id: 'diploma',
    icon: 'school',
    degree: 'Diploma in Computer Engineering',
    institute: 'Sigma Group of Institutes',
    location: 'Vadodara, Gujarat',
    year: '2018 - 2021',
  },
];
