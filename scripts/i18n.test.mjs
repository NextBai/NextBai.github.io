import test from 'node:test';
import assert from 'node:assert/strict';
import { getLangFromUrl, useTranslatedPath } from '../src/i18n/utils.ts';
import { ui } from '../src/i18n/ui.ts';

function assertMatchingKeys(zh, en, prefix = '') {
  const zhKeys = Object.keys(zh).sort();
  const enKeys = Object.keys(en).sort();
  assert.deepEqual(zhKeys, enKeys, `${prefix || 'UI dictionaries'}: object keys must match`);

  for (const key of zhKeys) {
    const path = prefix ? `${prefix}.${key}` : key;
    const zhValue = zh[key];
    const enValue = en[key];
    const zhIsObject = zhValue !== null && typeof zhValue === 'object' && !Array.isArray(zhValue);
    const enIsObject = enValue !== null && typeof enValue === 'object' && !Array.isArray(enValue);
    assert.equal(zhIsObject, enIsObject, `${path}: value shape must match`);
    if (zhIsObject) assertMatchingKeys(zhValue, enValue, path);
  }
}

test('detects supported language from URL', () => {
  assert.equal(getLangFromUrl(new URL('https://nextbai.github.io/zh/projects/signtalk/')), 'zh');
  assert.equal(getLangFromUrl(new URL('https://nextbai.github.io/en/publications/')), 'en');
});

test('falls back to Traditional Chinese for unknown language', () => {
  assert.equal(getLangFromUrl(new URL('https://nextbai.github.io/fr/')), 'zh');
});

test('translates homepage and nested routes', () => {
  assert.equal(useTranslatedPath('/', 'zh'), '/zh/');
  assert.equal(useTranslatedPath('/', 'en'), '/en/');
  assert.equal(useTranslatedPath('/projects/signtalk/', 'en'), '/en/projects/signtalk/');
});

test('Chinese and English UI dictionaries have identical nested object keys', () => {
  assertMatchingKeys(ui.zh, ui.en);
});
