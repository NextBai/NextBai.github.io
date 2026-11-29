import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPersonJsonLd, formatISODate, getLocalized, sortByDateDesc, sortPublications } from '../src/lib/data.ts';

test('sorts newest content first without mutating input', () => {
  const input = [{ data: { date: '2025-01-01' } }, { data: { date: '2026-01-01' } }];
  const sorted = sortByDateDesc(input);
  assert.equal(sorted[0].data.date, '2026-01-01');
  assert.equal(input[0].data.date, '2025-01-01');
});

test('sorts featured publications first, then newest', () => {
  const input = [
    { data: { featured: false, date: '2026-11-01' } },
    { data: { featured: true, date: '2025-05-01' } },
    { data: { featured: true, date: '2026-01-01' } },
  ];
  assert.deepEqual(sortPublications(input).map((item) => item.data.date), ['2026-01-01', '2025-05-01', '2026-11-01']);
});

test('formats dates for each language', () => {
  assert.equal(formatISODate('2026-10-29', 'zh'), '2026 年 10 月 29 日');
  assert.equal(formatISODate('2026-10-29', 'en'), 'October 29, 2026');
});

test('falls back to English when a translation is missing', () => {
  assert.equal(getLocalized({ zh: '', en: 'Computer vision' }, 'zh'), 'Computer vision');
  assert.equal(getLocalized(undefined, 'zh'), '');
});

test('builds Person JSON-LD without private email', () => {
  const schema = buildPersonJsonLd({
    name: { zh: '白東衢', en: 'Tung-Chu Bai' },
    role: { zh: '碩士生', en: "Master's student" },
    url: 'https://nextbai.github.io/zh/',
    links: [{ url: 'https://orcid.org/0009-0006-3031-2373' }],
  });
  assert.equal(schema['@type'], 'Person');
  assert.equal(schema.name, '白東衢');
  assert.equal(schema.email, undefined);
  assert.deepEqual(schema.sameAs, ['https://orcid.org/0009-0006-3031-2373']);
});
