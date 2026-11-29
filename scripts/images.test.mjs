import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

test('optimized portrait exists with expected dimensions', async () => {
  const path = fileURLToPath(new URL('../public/images/portrait-960.webp', import.meta.url));
  assert.ok(existsSync(path), 'run npm run prepare:images first');
  const metadata = await sharp(path).metadata();
  assert.equal(metadata.format, 'webp');
  assert.equal(metadata.width, 960);
  assert.equal(metadata.height, 1200);
});

test('Open Graph image exists at 1200 by 630', async () => {
  const path = fileURLToPath(new URL('../public/images/og-portrait.png', import.meta.url));
  assert.ok(existsSync(path), 'run npm run prepare:images first');
  const metadata = await sharp(path).metadata();
  assert.equal(metadata.format, 'png');
  assert.equal(metadata.width, 1200);
  assert.equal(metadata.height, 630);
});
