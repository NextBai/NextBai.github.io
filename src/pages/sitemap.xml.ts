import { getCollection } from 'astro:content';
import { supportedLangs } from '../i18n/utils';

export async function GET() {
  const publications = await getCollection('publications');
  const projects = await getCollection('projects');
  const routes = supportedLangs.flatMap((lang) => [
    `/${lang}/`,
    `/${lang}/writing/`,
    `/${lang}/publications/`,
    ...publications.map((entry) => `/${lang}/publications/${entry.data.slug}/`),
    `/${lang}/projects/`,
    ...projects.map((entry) => `/${lang}/projects/${entry.data.slug}/`),
    `/${lang}/about/`,
  ]);
  const urls = routes.map((route) => `https://nextbai.github.io${route}`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
