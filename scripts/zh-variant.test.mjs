import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

// 站內文件與介面字串一律繁體；這條閘門只做單一碼位比對，不做語意判斷，
// 因此在 CI 每次推送都能穩定擋下「四個／數據／驗證／相關」這類看得眼熟卻打錯的字。
// 字表來源見 zh-simplified-glyphs.json 的 _provenance，與五個研究公開倉的
// tools/zh_variant_scan.py 共用同一份標準，避免站內乾淨、倉內漏字。
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TABLE = JSON.parse(readFileSync(join(ROOT, 'scripts/zh-simplified-glyphs.json'), 'utf8'));
const GLYPHS = new Set(TABLE.glyphs);

const SCAN_DIRS = ['src', 'public', 'scripts', '.github'];
const TEXT_SUFFIXES = new Set(['.md', '.astro', '.ts', '.mjs', '.json', '.css', '.yml', '.yaml', '.txt', '.html']);
const SKIP_PARTS = new Set(['node_modules', 'dist', '.astro', '.git']);
// 字表本身必然含簡體碼位；跳過自己與資料檔，否則閘門會擋下它自己的定義。
const SELF_EXEMPT = new Set(['scripts/zh-simplified-glyphs.json', 'scripts/zh-variant.test.mjs']);

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (SKIP_PARTS.has(entry)) continue;
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (TEXT_SUFFIXES.has(entry.slice(entry.lastIndexOf('.')))) acc.push(full);
  }
  return acc;
}

test('zh content contains no simplified-only glyphs', () => {
  const findings = [];
  let scanned = 0;
  for (const dir of SCAN_DIRS) {
    for (const file of walk(join(ROOT, dir))) {
      const rel = relative(ROOT, file).replaceAll('\\', '/');
      if (SELF_EXEMPT.has(rel)) continue;
      scanned += 1;
      const lines = readFileSync(file, 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        const hits = [...new Set([...line].filter((ch) => GLYPHS.has(ch)))];
        if (hits.length) findings.push(`${rel}:${i + 1}: ${hits.join(' ')}`);
      });
    }
  }
  assert.ok(scanned > 40, `the scan degenerated to ${scanned} files — check SCAN_DIRS`);
  assert.deepEqual(findings, [], `Simplified-only glyphs found:\n${findings.join('\n')}`);
});
