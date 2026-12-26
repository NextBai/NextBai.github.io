import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const siteOrigin = 'https://nextbai.github.io';

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

function resolveInternal(url) {
  const clean = url.split(/[?#]/)[0];
  if (!clean || clean === '/') return join(dist, 'index.html');
  const path = join(dist, clean);
  if (existsSync(path) && statSync(path).isFile()) return path;
  if (existsSync(join(path, 'index.html'))) return join(path, 'index.html');
  return null;
}

function isLocalizedFile(file) {
  return /[\\/](zh|en)[\\/]/.test(file);
}

function emittedRoute(file) {
  const path = relative(dist, file).split(sep).join('/');
  if (path.endsWith('/index.html')) return `/${path.slice(0, -'/index.html'.length)}/`;
  return `/${path.replace(/\.html$/, '')}/`;
}

function getAttribute(tag, name) {
  return tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`, 'i'))?.[1];
}

function normalizeWhitespace(html) {
  return html.replace(/\s+/g, ' ').trim();
}

const htmlFiles = walk(dist).filter((file) => file.endsWith('.html')).sort();
const localizedPages = htmlFiles
  .filter(isLocalizedFile)
  .map((file) => ({ file, route: emittedRoute(file) }))
  .sort((a, b) => a.route < b.route ? -1 : a.route > b.route ? 1 : 0);

test('root redirects to Traditional Chinese', () => {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  assert.match(html, /url=\/zh\//);
});

test('built pages never load the analytics tag before visitor consent', () => {
  const analyticsScript = /<script\b[^>]*\bsrc=["']https:\/\/www\.googletagmanager\.com\/gtag\/js/i;
  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    assert.equal(analyticsScript.test(html), false, file);
  }
});

test('both language homepages have one H1 and correct lang', () => {
  for (const [lang, htmlLang] of [['zh', 'zh-Hant'], ['en', 'en']]) {
    const html = readFileSync(join(dist, lang, 'index.html'), 'utf8');
    assert.match(html, new RegExp(`<html lang="${htmlLang}"`));
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.match(html, /rel="canonical"/);
    assert.match(html, /hreflang="zh-Hant"/);
    assert.match(html, /hreflang="en"/);
    assert.match(html, /application\/ld\+json/);
  }
});

test('every localized page has exactly one H1', () => {
  for (const file of walk(dist).filter((file) => file.endsWith('.html') && /[\\/](zh|en)[\\/]/.test(file))) {
    const html = readFileSync(file, 'utf8');
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, file);
  }
});

test('every localized page has exact html lang metadata', () => {
  for (const { file, route } of localizedPages) {
    const html = readFileSync(file, 'utf8');
    const htmlTag = html.match(/<html\b[^>]*>/i)?.[0];
    assert.ok(htmlTag, `${file}: missing html element`);
    assert.equal(getAttribute(htmlTag, 'lang'), route.startsWith('/zh/') ? 'zh-Hant' : 'en', file);
  }
});

test('every localized page marks skip-link language parts', () => {
  assert.equal(localizedPages.length, 46);
  for (const { file, route } of localizedPages) {
    const html = readFileSync(file, 'utf8');
    const skipLink = html.match(/<a\b(?=[^>]*\bclass="skip-link")[^>]*>([\s\S]*?)<\/a>/i)?.[1];
    assert.ok(skipLink, `${file}: missing skip link`);
    const expected = route.startsWith('/zh/')
      ? '跳至主要內容 / <span lang="en">Skip to content</span>'
      : '<span lang="zh-Hant">跳至主要內容</span> / Skip to content';
    assert.equal(normalizeWhitespace(skipLink), expected, file);
  }
});

test('every localized page marks language-switcher endonyms', () => {
  assert.equal(localizedPages.length, 46);
  for (const { file } of localizedPages) {
    const html = readFileSync(file, 'utf8');
    const switcher = html.match(/<nav\b(?=[^>]*\bclass="language-switcher")[^>]*>([\s\S]*?)<\/nav>/i)?.[1];
    assert.ok(switcher, `${file}: missing language switcher`);
    const endonyms = [...switcher.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)]
      .map((match) => normalizeWhitespace(match[1]));
    assert.deepEqual(endonyms, [
      '<span lang="zh-Hant">中文</span>',
      '<span lang="en">EN</span>',
    ], file);
  }
});

test('root fallback marks English homepage link language', () => {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const link = html.match(/<a\b(?=[^>]*\bhref="\/en\/")[^>]*>Go to English homepage<\/a>/i)?.[0];
  assert.ok(link, 'missing English homepage fallback link');
  assert.equal(getAttribute(link, 'lang'), 'en');
});

test('every localized page has exact canonical and hreflang targets', () => {
  for (const { file, route } of localizedPages) {
    const html = readFileSync(file, 'utf8');
    const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]);
    const canonicalLinks = links.filter((link) => getAttribute(link, 'rel') === 'canonical');
    assert.equal(canonicalLinks.length, 1, `${file}: expected one canonical link`);
    assert.equal(getAttribute(canonicalLinks[0], 'href'), `${siteOrigin}${route}`, `${file}: canonical`);

    const zhPath = route.replace(/^\/en(?=\/|$)/, '/zh');
    const enPath = route.replace(/^\/zh(?=\/|$)/, '/en');
    for (const [hreflang, href] of [['zh-Hant', `${siteOrigin}${zhPath}`], ['en', `${siteOrigin}${enPath}`]]) {
      const alternates = links.filter((link) => getAttribute(link, 'rel') === 'alternate' && getAttribute(link, 'hreflang') === hreflang);
      assert.equal(alternates.length, 1, `${file}: expected one ${hreflang} alternate`);
      assert.equal(getAttribute(alternates[0], 'href'), href, `${file}: ${hreflang} alternate`);
    }
  }
});

test('every emitted JSON-LD script is a valid Person object without email', () => {
  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    const scripts = [...html.matchAll(/<script\b(?=[^>]*\btype="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/gi)];
    if (isLocalizedFile(file)) assert.ok(scripts.length > 0, `${file}: missing Person JSON-LD`);
    for (const match of scripts) {
      let schema;
      try {
        schema = JSON.parse(match[1]);
      } catch (error) {
        assert.fail(`${file}: invalid JSON-LD: ${error.message}`);
      }
      assert.ok(schema !== null && typeof schema === 'object' && !Array.isArray(schema), `${file}: JSON-LD must be an object`);
      assert.equal(schema['@type'], 'Person', file);
      assert.equal(typeof schema.name, 'string', `${file}: Person name must be a string`);
      assert.ok(schema.name.trim(), `${file}: Person name must not be empty`);
      assert.equal(schema.name, '白東衢', `${file}: Person name must be 白東衢`);
      assert.equal(Object.hasOwn(schema, 'email'), false, `${file}: Person JSON-LD must not expose email`);
    }
  }
});

test('all 14 localized publication detail pages mark exactly the self author', () => {
  const publicationDetails = localizedPages.filter(({ route }) => /^\/(?:zh|en)\/publications\/[^/]+\/$/.test(route));
  assert.equal(publicationDetails.length, 14);

  for (const { file, route } of publicationDetails) {
    const html = readFileSync(file, 'utf8');
    const authors = html.match(/<p class="authors">([\s\S]*?)<\/p>/)?.[1];
    assert.ok(authors, `${route}: missing authors paragraph`);
    const selfAuthors = [...authors.matchAll(/<strong>([\s\S]*?)<\/strong>/g)];
    assert.equal(selfAuthors.length, 1, `${route}: expected exactly one strong author`);
    assert.equal(selfAuthors[0][1], 'Tung-Chu Bai', `${route}: strong author must be Tung-Chu Bai`);
  }
});

test('404 uses a single-default-language title and marks English passage language', () => {
  const html = readFileSync(join(dist, '404.html'), 'utf8');
  assert.match(html, /<html lang="zh-Hant">/);
  assert.match(html, /<title>找不到頁面<\/title>/);
  assert.match(html, /<h1>找不到頁面 \/ <span lang="en">Page not found<\/span><\/h1>/);
  assert.match(html, /<p lang="en">This URL does not exist, or the content has moved\.<\/p>/);
  assert.match(html, /<a href="\/en\/" lang="en">English homepage<\/a>/);
});

test('sitemap URL set exactly matches the unique localized routes', () => {
  const xml = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const sitemapUrls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const outputUrls = localizedPages.map(({ route }) => `${siteOrigin}${route}`);
  assert.equal(sitemapUrls.length, 46);
  assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, 'sitemap URLs must be unique');
  assert.equal(outputUrls.length, 46);
  assert.equal(new Set(outputUrls).size, outputUrls.length, 'localized output routes must be unique');
  assert.deepEqual([...new Set(sitemapUrls)].sort(), [...new Set(outputUrls)].sort());
});

test('bilingual writing archive pages expose all 11 essays and filter controls', () => {
  for (const lang of ['zh', 'en']) {
    const html = readFileSync(join(dist, lang, 'writing', 'index.html'), 'utf8');
    const items = html.match(/<article\b[^>]*\bdata-writing-item\b/g) || [];
    assert.equal(items.length, 11, `${lang}/writing/: expected 11 essay cards`);
    assert.match(html, /data-writing-filter="models"/, `${lang}/writing/: missing category filter`);
    assert.match(html, /data-writing-search/, `${lang}/writing/: missing search input`);
    assert.match(html, /your-model-didnt-forget-it-learned-not-to-say-it|b1c814d0f1e3/, `${lang}/writing/: missing Erasure Index link`);
  }
});

test('built HTML contains no private email or dossier reference', () => {
  for (const file of walk(dist).filter((file) => file.endsWith('.html'))) {
    const html = readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/, file);
    assert.doesNotMatch(html, /其他有利審查資料/, file);
  }
});

test('all images have alt attributes and internal assets exist', () => {
  for (const file of walk(dist).filter((file) => file.endsWith('.html'))) {
    const html = readFileSync(file, 'utf8');
    for (const match of html.matchAll(/<img\b[^>]*>/g)) assert.match(match[0], /\balt=/, `${file}: ${match[0]}`);
    for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      assert.ok(resolveInternal(match[1]), `${file}: missing ${match[1]}`);
    }
    for (const match of html.matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of match[1].split(',')) {
        const url = candidate.trim().split(/\s+/)[0];
        if (url.startsWith('/')) assert.ok(resolveInternal(url), `${file}: missing ${url}`);
      }
    }
  }
});
