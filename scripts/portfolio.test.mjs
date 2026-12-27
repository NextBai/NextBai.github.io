import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

// 對外界面敘事一致性檢查（Phase 2c）：
// 重點是「已經驗證的」與「研究宣稱」必須在外觀上可分辨，且精選清單與
// 深度研究報告的 T1–T5 分類一致，避免首頁把未驗證的狀態當成成果呈現。

const contentRoot = fileURLToPath(new URL('../src/content/', import.meta.url));
const uiPath = fileURLToPath(new URL('../src/i18n/ui.ts', import.meta.url));
const files = readdirSync(contentRoot, { recursive: true })
  .filter((file) => String(file).endsWith('.md'))
  .map((file) => join(contentRoot, String(file)));

const projects = files
  .filter((file) => file.replaceAll('\\', '/').includes('/content/projects/'))
  .map((file) => matter(readFileSync(file, 'utf8')).data);
const siteFile = files.find((file) => file.replaceAll('\\', '/').includes('/content/site/'));
const site = matter(readFileSync(siteFile, 'utf8')).data;

const TIERS = ['T1', 'T2', 'T3', 'T4', 'T5'];
// 驗證狀態只有兩種：維護狀態由 tier 呈現（T5 歸檔與課程），不重複編碼成第三種證據。
const EVIDENCE = ['verified', 'research-claim'];
// 與報告 3.4 節一致：T2 公開旗艦才是首頁精選
const FLAGSHIP_SLUGS = ['boardeye', 'course-tutor', 'signtalk'];

function assertLocalized(value, label) {
  assert.equal(typeof value?.zh, 'string', `${label}.zh must be a string`);
  assert.equal(typeof value?.en, 'string', `${label}.en must be a string`);
  assert.ok(value.zh.trim(), `${label}.zh must not be empty`);
  assert.ok(value.en.trim(), `${label}.en must not be empty`);
}

test('every project declares a portfolio tier and an evidence label', () => {
  assert.ok(projects.length >= 5, 'projects collection must not be empty');
  for (const data of projects) {
    assert.ok(TIERS.includes(data.tier), `${data.slug}.tier must be one of ${TIERS.join(', ')}`);
    assert.ok(EVIDENCE.includes(data.evidence), `${data.slug}.evidence must be one of ${EVIDENCE.join(', ')}`);
  }
});

test('every evidence label states what was checked and when', () => {
  for (const data of projects) {
    assertLocalized(data.evidenceNote, `${data.slug}.evidenceNote`);
    assert.match(data.evidenceNote.zh, /\d{4}-\d{2}-\d{2}/, `${data.slug}.evidenceNote.zh needs a check date`);
    assert.match(data.evidenceNote.en, /\d{4}-\d{2}-\d{2}/, `${data.slug}.evidenceNote.en needs a check date`);
  }
});

test('featured projects are exactly the T2 public flagships', () => {
  for (const data of projects) {
    assert.equal(
      data.featured,
      data.tier === 'T2',
      `${data.slug}: featured must follow tier (T2 only), got tier=${data.tier} featured=${data.featured}`
    );
  }
  assert.deepEqual(projects.filter((data) => data.featured).map((data) => data.slug).sort(), FLAGSHIP_SLUGS);
});

test('a deployed status is only allowed with verified evidence and a live URL', () => {
  for (const data of projects) {
    if (data.status !== 'deployed') continue;
    assert.equal(data.evidence, 'verified', `${data.slug} claims deployment without verified evidence`);
    assert.ok(
      data.links.some((link) => !link.url.startsWith('https://github.com/')),
      `${data.slug} is labeled deployed but exposes no live URL`
    );
  }
});

test('SignTalk links to its verified Hugging Face demo', () => {
  const signtalk = projects.find((data) => data.slug === 'signtalk');
  assert.equal(signtalk.status, 'deployed');
  assert.equal(signtalk.evidence, 'verified');
  assert.ok(signtalk.links.some(({ url }) => url === 'https://huggingface.co/spaces/LawrenceBai/signtalk'));
});

test('Multi_SignView stays a research asset until the tri-modal run is executed', () => {
  const multi = projects.find((data) => data.slug === 'multi-signview');
  assert.equal(multi.tier, 'T3');
  assert.equal(multi.featured, false);
  assert.equal(multi.evidence, 'research-claim');
  assert.match(JSON.stringify(multi), /雙模態|bimodal|bi-modal/i, 'the bimodal finding must stay disclosed');
});

const PRIVATE_CODE_SLUGS = ['bloomwareapp'];
const boardEyeCitations = ['https://doi.org/10.5281/zenodo.25675514', 'https://doi.org/10.31224/7855'];

test('BoardEye links the software and paper separately', () => {
  const project = projects.find(({ slug }) => slug === 'boardeye');
  for (const citation of boardEyeCitations) {
    assert.ok(project.links.some(({ url }) => url === citation));
  }
});

const seaTrashArchive = 'https://doi.org/10.5281/zenodo.25675392';

test('SeaTrash links its archived detection code', () => {
  const project = projects.find(({ slug }) => slug === 'seatrash');
  assert.ok(project.links.some(({ url }) => url === seaTrashArchive));
});

const avatarArchive = 'https://doi.org/10.5281/zenodo.25675243';

test('Avatar Live links its source archive and identifies offline test limits', () => {
  const avatar = projects.find(({ slug }) => slug === 'realtime-translator-avatar-live');
  assert.ok(avatar.links.some(({ url }) => url === avatarArchive));
  assert.match(avatar.evidenceNote.en, /unmeasured/);
  assert.match(avatar.evidenceNote.zh, /未量測/);
});

const PUBLIC_CASE_STUDIES = new Map([
  ['course-tutor', 'https://www.tasker.com.tw/workroom/xiaobai/portfolio/2116'],
]);

test('projects link their public source repository or case study where available', () => {
  for (const data of projects) {
    if (PRIVATE_CODE_SLUGS.includes(data.slug)) {
      assert.deepEqual(data.links ?? [], [], `${data.slug} must not expose a link to a private repository`);
      assert.match(
        JSON.stringify(data.evidenceNote),
        /私有|private/i,
        `${data.slug} must state in its evidence note that the repository is private`
      );
      continue;
    }
    if (PUBLIC_CASE_STUDIES.has(data.slug)) {
      assert.ok(data.links.some(({ url }) => url === PUBLIC_CASE_STUDIES.get(data.slug)));
      continue;
    }
    assert.ok(
      data.links.some((link) => /^https:\/\/github\.com\/NextBai\/[A-Za-z0-9_.-]+$/.test(link.url)),
      `${data.slug} must link its source repository`
    );
  }
});

test('no project content references a repository outside the public allowlist', () => {
  // 對外足跡收斂到 6 個公開倉庫（2026-11-29 Phase 4）；2026-12-01 加入三個研究公開倉與其權重倉，
  // 同日再補上海廢偵測與胸腔 X 光偵測兩倉，研究線五倉至此全數對外。
  const PUBLIC_REPOS = [
    'https://github.com/NextBai/NextBai',
    'https://github.com/NextBai/NextBai.github.io',
    'https://github.com/NextBai/signtalk',
    'https://github.com/NextBai/Multi_SignView',
    'https://github.com/NextBai/realtime-translator-avatar-live',
    'https://github.com/NextBai/neonsynth',
    'https://github.com/NextBai/chesttag',
    'https://github.com/NextBai/chestnote',
    'https://github.com/NextBai/boardeye',
    'https://github.com/NextBai/seatrash',
    'https://github.com/NextBai/chesteye',
  ];
  // 權重一律走 Hugging Face 免費公開儲存，不會進入 Git 倉庫
  // 2026-12-01：加入免費 Static Space 展示面（`/spaces/LawrenceBai/…`），同樣是本人擁有且公開的去處
  const PUBLIC_MODEL_HOSTS = [
    'https://huggingface.co/LawrenceBai/',
    'https://huggingface.co/spaces/LawrenceBai/',
  ];
  const PRIVATIZED = ['2024graphicsb', '2025_Introduction_to_Interaction', 'messengerbot', 'AFAD_Age_Gender_Identify', '2026_AIoT', 'BloomWareApp'];
  for (const data of projects) {
    for (const link of data.links ?? []) {
      assert.ok(
        PUBLIC_REPOS.some((repo) => link.url.startsWith(repo)) ||
          PUBLIC_MODEL_HOSTS.some((host) => link.url.startsWith(host)) ||
          (data.slug === 'chesttag' && link.url === 'https://doi.org/10.64898/2026.08.08.26360020') ||
          (data.slug === 'chestnote' && link.url === 'https://doi.org/10.64898/2026.08.11.26360223') ||
          (data.slug === 'boardeye' && boardEyeCitations.includes(link.url)) ||
          (data.slug === 'seatrash' && link.url === seaTrashArchive) ||
          (data.slug === 'realtime-translator-avatar-live' && link.url === avatarArchive) ||
          PUBLIC_CASE_STUDIES.get(data.slug) === link.url,
        `${data.slug} links a repository that is not on the public allowlist: ${link.url}`
      );
    }
    const blob = JSON.stringify(data);
    for (const repo of PRIVATIZED) {
      assert.ok(
        !blob.includes(`github.com/NextBai/${repo}`),
        `${data.slug} still embeds a GitHub URL for the privatized ${repo}`
      );
    }
  }
});

test('site profile links the GitHub profile that is meant to link back', () => {
  assert.ok(
    site.links.some((link) => link.url === 'https://github.com/NextBai'),
    'site profile must link https://github.com/NextBai for the bidirectional entry'
  );
  // 站點自己必須有明確的 canonical URL，profile README 才能指回來
  const astroConfig = readFileSync(fileURLToPath(new URL('../astro.config.mjs', import.meta.url)), 'utf8');
  assert.match(astroConfig, /site:\s*'https:\/\/nextbai\.github\.io'/, 'astro.config must declare the Pages URL');
  const dataSource = readFileSync(fileURLToPath(new URL('../src/lib/data.ts', import.meta.url)), 'utf8');
  assert.match(dataSource, /sameAs:\s*site\.links\.map/, 'Person JSON-LD must publish the profile links as sameAs');
});

test('both dictionaries label every tier and evidence value', () => {
  const uiSource = readFileSync(uiPath, 'utf8');
  for (const key of EVIDENCE) {
    assert.equal(
      (uiSource.match(new RegExp(`(?:'|\\b)${key}(?:'|\\b):`, 'g')) ?? []).length,
      2,
      `evidence label '${key}' must exist in zh and en dictionaries`
    );
  }
  for (const tier of TIERS) {
    assert.equal(
      (uiSource.match(new RegExp(`\\b${tier}:`, 'g')) ?? []).length,
      2,
      `tier label ${tier} must exist in zh and en dictionaries`
    );
  }
});

test('the homepage uses the curated home project list', () => {
  const contentLib = readFileSync(fileURLToPath(new URL('../src/lib/content.ts', import.meta.url)), 'utf8');
  assert.match(
    contentLib,
    /export async function getHomeProjects\(\)/,
    'lib/content.ts must expose getHomeProjects()'
  );
  const home = readFileSync(fileURLToPath(new URL('../src/pages/[lang]/index.astro', import.meta.url)), 'utf8');
  assert.match(home, /getHomeProjects\(\)/, 'the homepage selected-projects section must use the curated home list');
  assert.doesNotMatch(home, /getFeaturedProjects\(\)/, 'the homepage must not depend on the tier-based featured list');
  assert.doesNotMatch(home, /const projects = await getProjects\(\)/, 'the homepage must not list every project');
});

test('project templates render the evidence label', () => {
  const card = readFileSync(fileURLToPath(new URL('../src/components/ProjectCard.astro', import.meta.url)), 'utf8');
  const detail = readFileSync(fileURLToPath(new URL('../src/pages/[lang]/projects/[slug].astro', import.meta.url)), 'utf8');
  assert.match(card, /data\.evidence/, 'ProjectCard must show the evidence label');
  assert.match(detail, /data\.evidence/, 'project detail page must show the evidence label');
  assert.match(detail, /evidenceNote/, 'project detail page must show what was verified');
});

test('Chest projects link versioned software separately from preprints', () => {
  for (const [slug, doi] of [
    ['chesteye', null],
    ['chesttag', '10.64898/2026.08.08.26360020'],
    ['chestnote', '10.64898/2026.08.11.26360223'],
  ]) {
    const { links } = projects.find(project => project.slug === slug);
    const urls = links.map(link => link.url);
    assert.ok(urls.includes('https://github.com/NextBai/' + slug + '/releases/tag/v1.0.0'), slug);
    if (doi) assert.ok(urls.includes('https://doi.org/' + doi), slug);
  }
});
