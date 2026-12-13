export interface SectionRouteConfig {
  path: string;
  sectionId: string;
  mountOrder: number;
  label: string;
  title: string;
  description: string;
}

export const SECTION_ROUTES: SectionRouteConfig[] = [
  {
    path: '/',
    sectionId: 'hero',
    mountOrder: 0,
    label: 'Home',
    title: 'aryankhandare.dev — Aryan Khandare | AI / ML Engineer & Backend Developer',
    description:
      'Futuristic AI developer portfolio of Aryan Khandare. Designing AI-powered products, deep learning systems, and premium full stack experiences.',
  },
  {
    path: '/about',
    sectionId: 'about',
    mountOrder: 1,
    label: 'About',
    title: 'About — Aryan Khandare | AI / ML Engineer & Product Builder',
    description:
      'Learn about Aryan Khandare, an AI/ML Engineer and Full Stack Developer building intelligent products, neural networks, and polished web interfaces.',
  },
  {
    path: '/tech-stack',
    sectionId: 'skills',
    mountOrder: 2,
    label: 'Tech Stack',
    title: 'Tech Stack — Aryan Khandare | AI, ML & Full Stack Technologies',
    description:
      'Explore Aryan Khandare’s technology stack across Python, PyTorch, TensorFlow, React, TypeScript, Next.js, FastAPI, Docker, and cloud tooling.',
  },
  {
    path: '/projects',
    sectionId: 'projects',
    mountOrder: 3,
    label: 'Projects',
    title: 'Projects — Aryan Khandare | Selected AI & Engineering Works',
    description:
      'Selected AI, machine learning, and full stack case studies built by Aryan Khandare, including MindVerse, Crypto Price Prediction, and Trust Engine.',
  },
  {
    path: '/experience',
    sectionId: 'experience',
    mountOrder: 4,
    label: 'Experience',
    title: 'Experience — Aryan Khandare | Engineering Journey',
    description:
      'Professional engineering experience, applied machine learning work, and full stack systems architecture journey of Aryan Khandare.',
  },
  {
    path: '/achievements',
    sectionId: 'achievements',
    mountOrder: 5,
    label: 'Achievements',
    title: 'Achievements — Aryan Khandare | Awards & Milestones',
    description:
      'Hackathon awards, technical honors, certifications, and engineering milestones achieved by Aryan Khandare.',
  },
  {
    path: '/coding-stats',
    sectionId: 'coding-stats',
    mountOrder: 6,
    label: 'Coding Stats',
    title: 'Coding Activity — Aryan Khandare | GitHub & Problem Solving',
    description:
      'GitHub contribution consistency, AI core metrics, and algorithmic coding activity of Aryan Khandare.',
  },
  {
    path: '/currently-building',
    sectionId: 'currently-building',
    mountOrder: 7,
    label: 'Currently Building',
    title: 'Currently Building — Aryan Khandare | Active Builds',
    description:
      'Active AI prototypes, research systems, and product experiments currently under development by Aryan Khandare.',
  },
  {
    path: '/identity-card',
    sectionId: 'identity-card',
    mountOrder: 8,
    label: 'Identity Card',
    title: 'Identity Card — Aryan Khandare | Interactive 3D Pass',
    description:
      'Interactive 3D physics-driven digital identity badge for Aryan Khandare.',
  },
  {
    path: '/contact',
    sectionId: 'contact',
    mountOrder: 9,
    label: 'Contact',
    title: 'Contact — Aryan Khandare | Let’s Create Something Real',
    description:
      'Connect with Aryan Khandare for AI/ML engineering collaborations, product builds, and backend consulting.',
  },
];

export const ROUTE_BY_PATH: Record<string, SectionRouteConfig> = Object.fromEntries(
  SECTION_ROUTES.map((route) => [route.path, route])
);

export const ROUTE_BY_SECTION_ID: Record<string, SectionRouteConfig> = Object.fromEntries(
  SECTION_ROUTES.map((route) => [route.sectionId, route])
);

/** Maps legacy `#hash` or section ID references to their clean route path */
export function normalizeSectionPath(target: string): string {
  const cleaned = target.replace(/^\/?#/, '').trim().toLowerCase();
  if (!cleaned || cleaned === 'hero' || cleaned === 'home') return '/';
  if (cleaned === 'skills' || cleaned === 'tech-stack') return '/tech-stack';
  const matchById = ROUTE_BY_SECTION_ID[cleaned];
  if (matchById) return matchById.path;
  if (target.startsWith('/')) return target;
  return `/${cleaned}`;
}
