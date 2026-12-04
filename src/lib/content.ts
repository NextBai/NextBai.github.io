import { getCollection } from 'astro:content';
import { sortByDateDesc, sortPublications } from './data';

export async function getSite() {
  const entries = await getCollection('site');
  if (entries.length !== 1) throw new Error(`Expected one site profile, received ${entries.length}`);
  return entries[0];
}

export async function getPublications() {
  return sortPublications(await getCollection('publications'));
}

export async function getFeaturedPublications() {
  return (await getPublications()).filter((entry) => entry.data.featured);
}

export async function getProjects() {
  return (await getCollection('projects')).sort((a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title));
}

// 首頁只呈現 T2 公開旗艦（featured 由 tier 決定，見 scripts/portfolio.test.mjs）
export async function getFeaturedProjects() {
  return (await getProjects()).filter((entry) => entry.data.featured);
}

// 求職導向的首頁精選：不受 T2 / T3 分層限制，依敘事順序排列。
const HOME_PROJECT_SLUGS = [
  'seatrash-marine-debris',
  'pcb-defect-detection',
  'vinbigdata-cxr-detection',
  'chest-xray-radlora',
  'cxr-grounded-report',
  'signar',
];

export async function getHomeProjects() {
  const projects = await getProjects();
  return HOME_PROJECT_SLUGS.map((slug) => projects.find((entry) => entry.data.slug === slug)).filter(
    (entry): entry is NonNullable<typeof entry> => Boolean(entry),
  );
}

export async function getWriting() {
  return (await getCollection('writing')).sort((a, b) => b.data.date.localeCompare(a.data.date));
}

export async function getTimeline() {
  return sortByDateDesc(await getCollection('timeline'));
}
