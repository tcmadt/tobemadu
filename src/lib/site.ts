export const site = {
  name: 'Tobé Madu',
  location: 'Atlanta, GA',
  headline: 'Healthcare Analytics · Artificial Intelligence · Digital Assets',
  description: 'Tobé Madu writes about healthcare analytics, AI and digital assets. Explore wound care research, interactive studies and software projects.',
  email: 'tobe.madu@gmail.com',
  linkedin: 'https://www.linkedin.com/in/tobemadu/',
} as const;

export const nav = [
  { href: '/writing/', label: 'Writing' },
  { href: '/#projects', label: 'Projects' },
  { href: '/#publications', label: 'Publications' },
  { href: '/#work', label: 'Experience' },
  { href: '/#contact', label: 'Contact' },
] as const;

export const topics = ['AI & Healthcare', 'Markets', 'Personal Essays'] as const;
export const demoPath = '/projects/treatment-history/';
export const studyPath = '/writing/ai-and-2222-diabetic-foot-ulcers/';

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return base + (path.startsWith('/') ? path : '/' + path);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export const clinicalDataPath = '/projects/clinical-data/';
export const reviewPath = '/evidence-review/';

export const day = (date: Date) => date.toISOString().slice(0, 10);
export const fullDate = (date: Date) => new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
}).format(date);

export const emailLink = (subject: string, body: string) =>
  'mailto:' + site.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
