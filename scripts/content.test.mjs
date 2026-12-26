import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const contentRoot = fileURLToPath(new URL('../src/content/', import.meta.url));
const files = readdirSync(contentRoot, { recursive: true })
  .filter((file) => String(file).endsWith('.md'))
  .map((file) => join(contentRoot, String(file)));

function entries(collection) {
  return files.filter((file) => file.replaceAll('\\', '/').includes(`/content/${collection}/`))
    .map((file) => ({ file, data: matter(readFileSync(file, 'utf8')).data }));
}

function assertLocalized(value, label) {
  assert.equal(typeof value?.zh, 'string', `${label}.zh must be a string`);
  assert.equal(typeof value?.en, 'string', `${label}.en must be a string`);
  assert.ok(value.zh.trim(), `${label}.zh must not be empty`);
  assert.ok(value.en.trim(), `${label}.en must not be empty`);
}

test('site profiles are bilingual and contain no private email', () => {
  const sites = entries('site');
  assert.ok(sites.length > 0, 'site profile must exist');
  for (const site of sites) {
    const label = relative(contentRoot, site.file);
    assertLocalized(site.data.name, `${label} name`);
    assertLocalized(site.data.tagline, `${label} tagline`);
    assertLocalized(site.data.bio, `${label} bio`);
    const source = readFileSync(site.file, 'utf8');
    assert.doesNotMatch(source, /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/, `${label} must not contain private email`);
  }
});

test('all content avoids private email, placeholders, and unsafe URLs', () => {
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    const label = relative(contentRoot, file);
    assert.doesNotMatch(source, /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/, `${label} must not contain private email`);
    assert.doesNotMatch(source, /\b(TODO|TBD|FIXME)\b/, label);
    assert.doesNotMatch(source, /其他有利審查資料/, label);
    assert.doesNotMatch(source, /\bhttp:\/\//i, `${label} has unsafe URL`);
    for (const match of source.matchAll(/url:\s*['"]?([^\s'"}\]]+)/g)) {
      assert.match(match[1], /^https:\/\//, `${label} has unsafe URL`);
    }
  }
});

test('slugs are unique within each collection', () => {
  for (const collection of ['site', 'publications', 'projects', 'timeline', 'writing']) {
    const slugs = entries(collection).map(({ data }) => data.slug);
    assert.equal(new Set(slugs).size, slugs.length, `${collection} slugs must be unique`);
  }
});

test('site content matches the approved inventory counts', () => {
  assert.equal(entries('publications').length, 7);
  // 6 個組合專案 + 2026-12-01 發布的 5 個研究公開倉專案
  assert.equal(entries('projects').length, 11);
  assert.equal(entries('timeline').length, 5);
  assert.equal(entries('writing').length, 11);
  assert.equal(entries('publications').filter(({ data }) => data.featured).length, 5);
  assert.equal(entries('projects').filter(({ data }) => data.featured).length, 3);
});

test('every writing essay has complete bilingual fields, cover, and HTTPS URLs', () => {
  const categories = new Set(['vision', 'models', 'systems']);
  for (const { data } of entries('writing')) {
    assertLocalized(data.title, `writing.${data.slug}.title`);
    assertLocalized(data.summary, `writing.${data.slug}.summary`);
    assertLocalized(data.coverAlt, `writing.${data.slug}.coverAlt`);
    assert.ok(categories.has(data.category), `writing.${data.slug}.category invalid: ${data.category}`);
    assert.match(data.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(data.cover, /^\/images\/writing\/[\w-]+\.webp$/);
    assert.match(data.urls?.zh ?? '', /^https:\/\//);
    assert.match(data.urls?.en ?? '', /^https:\/\//);
  }
});

test('every publication and project has complete bilingual copy', () => {
  for (const collection of ['publications', 'projects']) {
    for (const { data } of entries(collection)) {
      for (const key of collection === 'publications'
        ? ['title', 'venue', 'summary']
        : ['tagline', 'problem', 'approach', 'outcome', 'role']) {
        assertLocalized(data[key], `${data.slug}.${key}`);
      }
    }
  }
});

test('content dates and years are consistent', () => {
  for (const { data } of entries('publications')) {
    assert.match(data.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(Number(data.date.slice(0, 4)), data.year);
  }
  for (const { data } of entries('projects')) {
    assert.ok(Number.isInteger(data.year));
  }
  for (const { data } of entries('timeline')) {
    assert.match(data.date, /^\d{4}(-\d{2})?(-\d{2})?$/);
    if (data.endDate) assert.match(data.endDate, /^\d{4}(-\d{2})?(-\d{2})?$/);
  }
});

test('every publication has a verified source and update date', () => {
  for (const { data } of entries('publications')) {
    assert.match(data.lastUpdated, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(data.source?.url ?? '', /^https:\/\//);
    assertLocalized(data.source?.label, `${data.slug}.source.label`);
  }
});

test('CVPR submission is never labeled as accepted', () => {
  const cvpr = entries('publications').find(({ data }) => data.slug === 'cvpr-2027-selective-action-anticipation');
  assert.equal(cvpr?.data.status, 'submission');
  assert.doesNotMatch(JSON.stringify(cvpr?.data), /accepted|已接受/i);
});

test('team project states collaboration rather than sole ownership', () => {
  const bloom = entries('projects').find(({ data }) => data.slug === 'bloomwareapp');
  assert.equal(bloom?.data.category, 'team');
  assert.equal(bloom?.data.status, 'team-project');
  assert.match(bloom?.data.role.zh ?? '', /團隊/);
});
