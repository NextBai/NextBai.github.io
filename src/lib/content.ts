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

export async function getTimeline() {
  return sortByDateDesc(await getCollection('timeline'));
}
