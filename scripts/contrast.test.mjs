import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function luminance(hex) {
  const channels = hex.replace('#', '').match(/.{2}/g).map((value) => parseInt(value, 16) / 255);
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

test('core text color pairs meet WCAG AA', () => {
  const css = readFileSync(fileURLToPath(new URL('../src/styles/global.css', import.meta.url)), 'utf8');
  const token = (name) => css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
  const pairs = [
    ['ink', 'paper'],
    ['muted', 'paper'],
    ['teal', 'paper'],
    ['surface', 'teal'],
    ['ochre-ink', 'paper'],
    // 專案卡片與證據徽章實際落在 --surface 背景上（ProjectCard.astro / global.css）
    ['muted', 'surface'],
    ['teal', 'surface'],
    ['ochre-ink', 'surface'],
    ['ink', 'surface'],
  ];
  for (const [foreground, background] of pairs) {
    assert.ok(contrast(token(foreground), token(background)) >= 4.5, `${foreground}/${background}`);
  }
});
