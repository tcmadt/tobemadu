export const site = {
  name: 'Tobe Madu',
  location: 'Atlanta, GA',
  headline: 'Data & Analytics Leader · Builder · Digital-Asset Researcher',
  description:
    'Tobe Madu leads analytics teams and builds decision-support systems. Atlanta-based data and analytics leader, builder, and digital-asset researcher.',
  email: 'tobe.madu@gmail.com',
  linkedin: 'https://www.linkedin.com/in/tobemadu/',
  github: 'https://github.com/tcmadt',
  researchPaper: 'https://tcmadt.github.io/coin-history-research/',
} as const;

export const bio = [
  'I lead analytics teams and build decision-support systems that turn messy data into business outcomes. Most recently, I spent six years at Net Health—finishing as Team Lead, Data Science (BI & Analytics)—where I led a 5-person team across reporting architecture, self-serve data products, clinical research, and client consulting. Before that, I worked in wound-imaging data science at Tissue Analytics and medical-device market research at GlobalData.',
  "Outside healthcare analytics, I've spent 10+ years following and researching digital-asset markets hands-on, and I build consumer apps and AI-assisted tools.",
] as const;

export const nav = [
  { href: '/#work', label: 'Work' },
  { href: '/#projects', label: 'Projects' },
  { href: '/writing', label: 'Writing' },
  { href: '/#contact', label: 'Contact' },
] as const;

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (path === '/') return `${base}/` || '/';
  if (path.startsWith('/#')) return `${base}/${path.slice(1)}`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
