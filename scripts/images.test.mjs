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

test('all 14 editorial writing covers exist at 1200 by 675 WebP', async () => {
  const slugs = [
    'ai-pushback-thirteen-models',
    'fourgifts-taiwan-open-source',
    'post-quantum-acceleration',
    'ai-agents-wedding',
    'claude-conjectures',
    'radaibench-radiology-ai',
    'google-atlas-2',
    'deepseek-v41-flash-1214',
    'gpt63-astra-six-scores',
    'erasure-index-model-unlearning',
    'cohere-transcribe-2-vs-whisperx',
    'cloudflare-post-quantum-migration',
    'qwen4-generation-comparison',
    'seatrash-marine-debris',
  ];
  for (const slug of slugs) {
    const path = fileURLToPath(new URL(`../public/images/writing/${slug}.webp`, import.meta.url));
    assert.ok(existsSync(path), `missing writing cover for ${slug}`);
    const metadata = await sharp(path).metadata();
    assert.equal(metadata.format, 'webp');
    assert.equal(metadata.width, 1200);
    assert.equal(metadata.height, 675);
  }
});
