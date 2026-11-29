import type { Lang } from '../i18n/utils';

export function sortByDateDesc<T extends { data: { date: string } }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.data.date.localeCompare(a.data.date));
}

export function sortPublications<T extends { data: { featured: boolean; date: string } }>(items: T[]): T[] {
  return [...items].sort((a, b) =>
    Number(b.data.featured) - Number(a.data.featured) || b.data.date.localeCompare(a.data.date)
  );
}

export function getLocalized(value: { zh?: string; en?: string } | undefined, lang: Lang): string {
  if (!value) return '';
  return value[lang]?.trim() || value.en?.trim() || value.zh?.trim() || '';
}

export function formatISODate(date: string, lang: Lang): string {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return date;
  if (lang === 'zh') return `${year} 年 ${month} 月 ${day} 日`;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[month - 1]} ${day}, ${year}`;
}

export interface PersonJsonLdInput {
  name: { zh?: string; en?: string };
  role: { zh?: string; en?: string };
  url: string;
  links: Array<{ url: string }>;
}

export function buildPersonJsonLd(site: PersonJsonLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name.zh || site.name.en || '',
    alternateName: site.name.en,
    jobTitle: site.role.en || site.role.zh || '',
    url: site.url,
    sameAs: site.links.map((link) => link.url),
  };
}
