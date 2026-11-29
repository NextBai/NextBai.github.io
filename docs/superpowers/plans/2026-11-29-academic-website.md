# NextBai 個人學術網站 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立可部署至 `NextBai.github.io` 的 Astro 中英雙語個人學術網站，整合 7 篇著作、6 個精選專案、學經歷與獲獎。

**Architecture:** Astro 靜態輸出；Content Collections 管理本地內容；`/zh/` 與 `/en/` 手動雙語路由；自訂 CSS 設計系統；GitHub Actions 部署。網站不依賴即時 ORCID／GitHub API，也不引入後端。

**Tech Stack:** Astro current stable、TypeScript strict、Node.js 24、CSS、Node built-in test runner、gray-matter、Sharp、GitHub Pages Actions。

**Spec:** `docs/superpowers/specs/2026-11-29-academic-website-design.md`

## Global Constraints

- 預設語言為繁體中文；英文為完整第二語言。
- 網站根路徑 `/` 重新導向至 `/zh/`。
- 第一版固定收錄 7 篇 publications、6 個 featured projects、至少 5 個 timeline entries。
- 不公開私人 Email、29 頁備審 PDF 或未授權個人資料。
- 不在第一版呼叫 ORCID／GitHub API，也不建立會員、留言、搜尋後端、分析追蹤或聯絡表單。
- CVPR 2027 項目必須標示為 `submission`，不得呈現為已接受論文。
- 團隊專案必须標示個人角色，不得宣稱個人獨占成果。
- 所有外部連結使用 `https://`；沒有驗證的 Demo、DOI、ISBN 或頁碼不得猜測。
- 不使用 UI component library、外部字型 CDN、模板化漸層或過度動畫。
- 顏色使用規格中的暖紙色 `#F4F1EA`、深墨綠 `#17201E`、深青 `#0D6B63`、赭色 `#C46A3B`。
- 支援 320px、768px、1280px、1440px 寬度；鍵盤可操作；對比符合 WCAG AA。
- 所有網站對外查證與瀏覽器 QA 使用 ego-browser。
- 不在使用者明確授權前建立 Git commit、push、建立 GitHub repository 或發布網站。
- 不在文件或程式碼留下 `TODO`、`TBD` 或未實作 placeholder。

## File Structure

- `package.json`：腳本與依賴。
- `astro.config.mjs`：static output、site URL、manual i18n。
- `tsconfig.json`：Astro strict TypeScript。
- `src/content.config.ts`：publications、projects、timeline、site schemas。
- `src/content/site/profile.md`：全站個人資料。
- `src/content/publications/*.md`：7 篇著作。
- `src/content/projects/*.md`：6 個專案。
- `src/content/timeline/*.md`：教育、研究與獲獎。
- `src/i18n/utils.ts`：語言判斷與路徑轉換。
- `src/i18n/ui.ts`：介面文字字典。
- `src/lib/content.ts`：Content Collections 查詢與排序。
- `src/lib/data.ts`：純資料排序、日期與 JSON-LD 函式。
- `src/layouts/BaseLayout.astro`：HTML head、SEO、skip link、Header、Footer。
- `src/components/*.astro`：可重用區塊與卡片。
- `src/pages/index.astro`：根路徑重新導向。
- `src/pages/[lang]/index.astro`：雙語首頁。
- `src/pages/[lang]/publications/index.astro`：著作列表。
- `src/pages/[lang]/publications/[slug].astro`：著作詳細頁。
- `src/pages/[lang]/projects/index.astro`：專案列表與篩選。
- `src/pages/[lang]/projects/[slug].astro`：專案詳細頁。
- `src/pages/[lang]/about.astro`：關於頁。
- `src/pages/404.astro`：雙語 404。
- `src/pages/robots.txt`、`src/pages/sitemap.xml.ts`：搜尋引擎檔案。
- `src/styles/global.css`：設計 token、版面、元件樣式與響應式規則。
- `src/assets/portrait.jpg`：使用者提供的照片原圖。
- `public/images/*`：最佳化肖像與 OG image。
- `public/favicon.svg`：網站圖示。
- `scripts/*.test.mjs`：i18n、內容、圖片與 build 檢查。
- `scripts/prepare-images.mjs`：圖片最佳化。
- `.github/workflows/deploy.yml`：GitHub Pages 部署。

---

### Task 1: 建立 Astro 靜態網站基礎與設計 token

**Files:**

- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `src/env.d.ts`
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/styles/global.css`
- Create: `src/pages/index.astro`
- Create: `public/favicon.svg`
- Copy: `C:/Users/XiaoBai/Desktop/人設維運/共同素材 (來自使用者)/AI沙龍照.jpg` → `src/assets/portrait.jpg`

**Interfaces:**

- Produces: `npm run dev`、`npm run build`、`npm run check`、`npm test`。
- Produces: `BaseLayout` props `{ lang: Lang; title: string; description: string; path: string }`。
- Produces: CSS custom properties `--paper`、`--surface`、`--ink`、`--teal`、`--ochre`、`--line`、`--font-serif`、`--font-sans`。

- [ ] **Step 1: 建立 package.json**

```json
{
  "name": "nextbai-academic-site",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "check": "astro check",
    "test": "node --test scripts/*.test.mjs",
    "prepare:images": "node scripts/prepare-images.mjs"
  },
  "devDependencies": {
    "@astrojs/check": "latest",
    "astro": "latest",
    "gray-matter": "latest",
    "sharp": "latest",
    "typescript": "latest"
  }
}
```

- [ ] **Step 2: 建立 Astro 與 TypeScript 設定**

`astro.config.mjs`：

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nextbai.github.io',
  output: 'static',
  i18n: {
    locales: ['zh', 'en'],
    defaultLocale: 'zh',
    routing: 'manual',
  },
});
```

`tsconfig.json`：

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}
```

`src/env.d.ts`：

```ts
/// <reference types="astro/client" />
```

- [ ] **Step 3: 安裝依賴並確認版本**

Run:

```bash
npm install
npm run check
```

Expected: install succeeds; Astro reports no project errors. Record the resolved Astro version from `package-lock.json`; do not replace the lockfile with `latest` ranges afterward.

- [ ] **Step 4: 建立根重新導向與 favicon**

`src/pages/index.astro`：

```astro
<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="refresh" content="0;url=/zh/" />
    <link rel="canonical" href="https://nextbai.github.io/zh/" />
    <title>白東衢 | Tung-Chu Bai</title>
  </head>
  <body>
    <p><a href="/zh/">前往繁體中文首頁</a> · <a href="/en/">Go to English homepage</a></p>
  </body>
</html>
```

`public/favicon.svg`：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#0D6B63"/>
  <path d="M18 14h17c11 0 18 6 18 15 0 6-3 10-8 12l10 13H42L33 42h-7v12H18V14Zm7 7v14h9c6 0 9-2 9-7s-3-7-9-7h-9Z" fill="#F4F1EA"/>
</svg>
```

- [ ] **Step 5: 建立 BaseLayout 與全域樣式基礎**

`src/layouts/BaseLayout.astro`：

```astro
---
import '../styles/global.css';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';
import type { Lang } from '../i18n/utils';

interface Props {
  lang: Lang;
  title: string;
  description: string;
  path: string;
}

const { lang, title, description, path } = Astro.props;
const htmlLang = lang === 'zh' ? 'zh-Hant' : 'en';
const canonical = new URL(path, Astro.site).href;
const alternatePath = path.replace(/^\/(zh|en)(?=\/|$)/, lang === 'zh' ? '/en' : '/zh');
---

<!doctype html>
<html lang={htmlLang}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    <link rel="alternate" hreflang="zh-Hant" href={new URL(path.replace(/^\/(zh|en)(?=\/|$)/, '/zh'), Astro.site).href} />
    <link rel="alternate" hreflang="en" href={new URL(alternatePath, Astro.site).href} />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={canonical} />
    <meta property="og:image" content="https://nextbai.github.io/images/og-portrait.png" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>
  <body>
    <a class="skip-link" href="#main">跳至主要內容 / Skip to content</a>
    <Header lang={lang} currentPath={path} />
    <main id="main">
      <slot />
    </main>
    <Footer lang={lang} />
  </body>
</html>
```

`src/styles/global.css`：

```css
:root {
  --paper: #f4f1ea;
  --surface: #fcfaf5;
  --ink: #17201e;
  --muted: #58625f;
  --teal: #0d6b63;
  --ochre: #c46a3b;
  --ochre-ink: #93431f;
  --line: #d9d4c9;
  --font-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "Iowan Old Style", Georgia, serif;
  --font-sans: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", Inter, "Segoe UI", system-ui, sans-serif;
  --content: 72rem;
  --radius: 0.75rem;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--font-sans);
  line-height: 1.75;
  text-rendering: optimizeLegibility;
}
a { color: var(--teal); text-underline-offset: 0.2em; }
a:hover { color: var(--ochre-ink); }
img { display: block; max-width: 100%; height: auto; }
button { font: inherit; }
:focus-visible { outline: 3px solid var(--ochre); outline-offset: 4px; }
.skip-link {
  position: absolute;
  left: 1rem;
  top: -5rem;
  z-index: 100;
  padding: 0.75rem 1rem;
  background: var(--ink);
  color: var(--surface);
}
.skip-link:focus { top: 1rem; }
.container { width: min(calc(100% - 2rem), var(--content)); margin-inline: auto; }
.section { padding-block: clamp(3rem, 7vw, 6rem); }
.eyebrow {
  color: var(--teal);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
h1, h2, h3 { font-family: var(--font-serif); line-height: 1.25; text-wrap: balance; }
h1 { font-size: clamp(2.5rem, 6vw, 5.5rem); }
h2 { font-size: clamp(2rem, 4vw, 3.25rem); }
h3 { font-size: clamp(1.25rem, 2vw, 1.65rem); }
p { text-wrap: pretty; }
html[lang="en"] body { font-family: Inter, "Segoe UI", system-ui, sans-serif; }
html[lang="en"] h1, html[lang="en"] h2, html[lang="en"] h3 { font-family: "Iowan Old Style", "Palatino Linotype", Georgia, serif; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

- [ ] **Step 6: 建立可運作的基礎 Header 與 Footer**

`src/components/Header.astro`：

```astro
---
interface Props { lang: 'zh' | 'en'; currentPath: string }
const { lang } = Astro.props;
const base = lang === 'zh' ? '/zh' : '/en';
---
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href={`${base}/`}>{lang === 'zh' ? '白東衢' : 'Tung-Chu Bai'}</a>
    <nav class="primary-navigation" aria-label={lang === 'zh' ? '主要導覽' : 'Primary navigation'}>
      <a href={`${base}/publications/`}>{lang === 'zh' ? '研究與論文' : 'Research & Publications'}</a>
      <a href={`${base}/projects/`}>{lang === 'zh' ? '精選專案' : 'Selected Projects'}</a>
      <a href={`${base}/about/`}>{lang === 'zh' ? '關於與聯絡' : 'About & Contact'}</a>
    </nav>
  </div>
</header>
```

`src/components/Footer.astro`：

```astro
---
import type { Lang } from '../i18n/utils';
interface Props { lang: Lang }
const { lang } = Astro.props;
---
<footer class="site-footer">
  <div class="container footer-inner">
    <p>© {new Date().getFullYear()} Tung-Chu Bai / 白東衢</p>
    <a href={lang === 'zh' ? '/zh/about/' : '/en/about/'}>{lang === 'zh' ? '聯絡' : 'Contact'}</a>
  </div>
</footer>
```

Copy the portrait source before the first page component imports it:

```bash
cp "C:/Users/XiaoBai/Desktop/人設維運/共同素材 (來自使用者)/AI沙龍照.jpg" "src/assets/portrait.jpg"
```

- [ ] **Step 7: 建置驗證**

Run:

```bash
npm run build
```

Expected: `dist/index.html` exists and contains `/zh/`; build exits successfully.

---

### Task 2: 雙語路徑工具與介面字典

**Files:**

- Create: `src/i18n/utils.ts`
- Create: `src/i18n/ui.ts`
- Create: `scripts/i18n.test.mjs`

**Interfaces:**

- Produces: `type Lang = 'zh' | 'en'`。
- Produces: `getLangFromUrl(url: URL): Lang`。
- Produces: `useTranslatedPath(path: string, targetLang: Lang): string`。
- Produces: `ui` dictionary with `nav`、`common`、`home`、`publications`、`projects`、`about` keys.

- [ ] **Step 1: 撰寫失敗測試**

`scripts/i18n.test.mjs`：

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { getLangFromUrl, useTranslatedPath } from '../src/i18n/utils.ts';

test('detects supported language from URL', () => {
  assert.equal(getLangFromUrl(new URL('https://nextbai.github.io/zh/projects/signar/')), 'zh');
  assert.equal(getLangFromUrl(new URL('https://nextbai.github.io/en/publications/')), 'en');
});

test('falls back to Traditional Chinese for unknown language', () => {
  assert.equal(getLangFromUrl(new URL('https://nextbai.github.io/fr/')), 'zh');
});

test('translates homepage and nested routes', () => {
  assert.equal(useTranslatedPath('/', 'zh'), '/zh/');
  assert.equal(useTranslatedPath('/', 'en'), '/en/');
  assert.equal(useTranslatedPath('/projects/signar/', 'en'), '/en/projects/signar/');
});
```

- [ ] **Step 2: 執行測試確認失敗**

Run:

```bash
npm test
```

Expected: FAIL because `src/i18n/utils.ts` does not exist.

- [ ] **Step 3: 實作路徑工具**

`src/i18n/utils.ts`：

```ts
export const supportedLangs = ['zh', 'en'] as const;
export type Lang = (typeof supportedLangs)[number];
export const defaultLang: Lang = 'zh';

export function getLangFromUrl(url: URL): Lang {
  const segment = url.pathname.split('/')[1];
  return supportedLangs.includes(segment as Lang) ? segment as Lang : defaultLang;
}

export function useTranslatedPath(path: string, targetLang: Lang): string {
  const cleanPath = path === '/' ? '' : path.replace(/^\//, '').replace(/\/$/, '');
  return `/${targetLang}${cleanPath ? `/${cleanPath}` : ''}/`;
}
```

- [ ] **Step 4: 建立完整介面字典**

`src/i18n/ui.ts`：

```ts
import type { Lang } from './utils';

export const ui = {
  zh: {
    nav: { home: '首頁', publications: '研究與論文', projects: '精選專案', about: '關於與聯絡' },
    common: { viewPaper: '查看論文', viewProject: '查看專案', sourceCode: '原始碼', doi: 'DOI', featured: '精選', all: '全部', back: '返回', research: '研究', selectedWork: '精選著作', work: '專案', path: '學經歷', connect: '聯絡', profile: '個人檔案', role: '個人角色', status: '狀態', topics: '主題' },
    home: {
      research: '研究主軸',
      selectedPublications: '精選著作',
      selectedProjects: '代表專案',
      timeline: '學經歷與獲獎',
      contact: '聯絡',
    },
    publications: { title: '研究與論文', subtitle: '從手語辨識到胸腔 X 光與可靠預測，整理目前的研究與投稿。', status: { 'conference-paper': '會議論文', preprint: '預印本', submission: '投稿' } },
    projects: { title: '精選專案', subtitle: '從模型研究到可部署系統，選取能代表研究與工程能力的作品。', filter: '篩選專案', status: { deployed: '已部署', prototype: '原型', 'research-prototype': '研究原型', 'design-study': '設計研究', 'team-project': '團隊專題' }, categories: { all: '全部', research: '研究', systems: '系統', creative: '創意編程', team: '團隊專題' } },
    about: { title: '關於白東衢', biography: '個人介紹', education: '學經歷', interests: '研究興趣', contact: '公開聯絡方式' },
  },
  en: {
    nav: { home: 'Home', publications: 'Research & Publications', projects: 'Selected Projects', about: 'About & Contact' },
    common: { viewPaper: 'View paper', viewProject: 'View project', sourceCode: 'Source code', doi: 'DOI', featured: 'Featured', all: 'All', back: 'Back', research: 'Research', selectedWork: 'Selected work', work: 'Work', path: 'Path', connect: 'Connect', profile: 'Profile', role: 'Role', status: 'Status', topics: 'Topics' },
    home: { research: 'Research focus', selectedPublications: 'Selected publications', selectedProjects: 'Selected projects', timeline: 'Education & Awards', contact: 'Contact' },
    publications: { title: 'Research & Publications', subtitle: 'Work spanning sign-language recognition, chest X-ray analysis, and reliable prediction.', status: { 'conference-paper': 'Conference paper', preprint: 'Preprint', submission: 'Submission' } },
    projects: { title: 'Selected Projects', subtitle: 'A curated selection of research prototypes, deployed systems, and engineering work.', filter: 'Filter projects', status: { deployed: 'Deployed', prototype: 'Prototype', 'research-prototype': 'Research prototype', 'design-study': 'Design study', 'team-project': 'Team project' }, categories: { all: 'All', research: 'Research', systems: 'Systems', creative: 'Creative coding', team: 'Team project' } },
    about: { title: 'About Tung-Chu Bai', biography: 'Biography', education: 'Education', interests: 'Research interests', contact: 'Public contact links' },
  },
} satisfies Record<Lang, Record<string, unknown>>;
```

- [ ] **Step 5: 執行測試與型別檢查**

Run:

```bash
npm test
npm run check
```

Expected: all tests PASS; no TypeScript errors.

---

### Task 3: Content Collections schema 與內容驗證器

**Files:**

- Create: `src/content.config.ts`
- Create: `scripts/content.test.mjs`
- Create: `src/content/site/profile.md`

**Interfaces:**

- Produces: collections `site`、`publications`、`projects`、`timeline`。
- Produces: `LocalizedText` shape `{ zh: string; en: string }` in every schema。
- Produces: content validator rejecting missing translations, duplicate slugs, unsafe URLs, private emails, and placeholder text.

- [ ] **Step 1: 撰寫內容驗證失敗測試**

`scripts/content.test.mjs`：

```js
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

test('site profile is bilingual and contains no private email', () => {
  const [site] = entries('site');
  assert.ok(site, 'site profile must exist');
  assertLocalized(site.data.name, 'name');
  assertLocalized(site.data.tagline, 'tagline');
  assertLocalized(site.data.bio, 'bio');
  const source = readFileSync(site.file, 'utf8');
  assert.doesNotMatch(source, /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
});

test('all content avoids placeholders and unsafe URLs', () => {
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /\b(TODO|TBD|FIXME)\b/, relative(contentRoot, file));
    assert.doesNotMatch(source, /其他有利審查資料/, relative(contentRoot, file));
    for (const match of source.matchAll(/url:\s*['"]?([^\s'"}\]]+)/g)) {
      assert.match(match[1], /^https:\/\//, `${relative(contentRoot, file)} has unsafe URL`);
    }
  }
});

test('publication and project slugs are unique within each collection', () => {
  for (const collection of ['publications', 'projects']) {
    const slugs = entries(collection).map(({ data }) => data.slug);
    assert.equal(new Set(slugs).size, slugs.length, `${collection} slugs must be unique`);
  }
});
```

- [ ] **Step 2: 執行測試確認失敗**

Run:

```bash
npm test
```

Expected: FAIL because content config/profile do not exist.

- [ ] **Step 3: 建立 Content Collections schemas**

`src/content.config.ts`：

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const localizedText = z.object({
  zh: z.string().min(1),
  en: z.string().min(1),
});

const link = z.object({
  label: localizedText,
  url: z.string().url().refine((url) => url.startsWith('https://')),
});

const author = z.object({
  name: z.string().min(1),
  isSelf: z.boolean().default(false),
});

export const collections = {
  site: defineCollection({
    loader: glob({ base: './src/content/site', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      name: localizedText,
      publishedName: z.string(),
      role: localizedText,
      tagline: localizedText,
      bio: localizedText,
      location: z.string(),
      researchInterests: z.array(localizedText).min(3),
      skills: z.array(z.object({ group: localizedText, items: z.array(z.string()).min(1) })).min(3),
      links: z.array(link).min(4),
      portrait: z.string(),
    }),
  }),
  publications: defineCollection({
    loader: glob({ base: './src/content/publications', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      featured: z.boolean().default(false),
      status: z.enum(['conference-paper', 'preprint', 'submission']),
      year: z.number().int().min(2020).max(2100),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      title: localizedText,
      authors: z.array(author).min(1),
      venue: localizedText,
      summary: localizedText,
      source: link,
      links: z.array(link).default([]),
      tags: z.array(z.string()).min(1),
    }),
  }),
  projects: defineCollection({
    loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      featured: z.boolean().default(true),
      category: z.enum(['research', 'systems', 'creative', 'team']),
      status: z.enum(['deployed', 'prototype', 'research-prototype', 'design-study', 'team-project']),
      year: z.number().int().min(2020).max(2100),
      title: z.string(),
      tagline: localizedText,
      problem: localizedText,
      approach: localizedText,
      outcome: localizedText,
      role: localizedText,
      stack: z.array(z.string()).min(2),
      links: z.array(link).min(1),
    }),
  }),
  timeline: defineCollection({
    loader: glob({ base: './src/content/timeline', pattern: '**/*.md' }),
    schema: z.object({
      slug: z.string(),
      kind: z.enum(['education', 'research', 'award']),
      date: z.string().regex(/^\d{4}(-\d{2})?(-\d{2})?$/),
      endDate: z.string().regex(/^\d{4}(-\d{2})?(-\d{2})?$/).optional(),
      title: localizedText,
      organization: localizedText,
      description: localizedText,
    }),
  }),
};
```

- [ ] **Step 4: 建立全站 profile 內容**

`src/content/site/profile.md`：

```md
---
slug: profile
name:
  zh: 白東衢
  en: Tung-Chu Bai
publishedName: TUNG-CHU BAI
role:
  zh: 國立臺灣海洋大學資訊工程學系碩士生
  en: Master's student in Computer Science and Engineering at National Taiwan Ocean University
tagline:
  zh: 以電腦視覺與深度學習，研究更自然的人機互動。
  en: Building more natural human–computer interaction through computer vision and deep learning.
bio:
  zh: 白東衢目前就讀於國立臺灣海洋大學資訊工程學系碩士班，畢業於銘傳大學應用人工智慧學系。研究興趣包括電腦視覺、深度學習與機器學習，近期研究涵蓋胸腔 X 光影像分析、自動影像報告生成、模型高效微調與手語辨識。
  en: Tung-Chu Bai is a master's student in the Department of Computer Science and Engineering at National Taiwan Ocean University and holds a bachelor's degree in Applied Artificial Intelligence from Ming Chuan University. His research interests include computer vision, deep learning, and machine learning. Recent work spans chest X-ray analysis, automated report generation, efficient model adaptation, and sign-language recognition.
location: Taiwan
researchInterests:
  - { zh: 電腦視覺, en: Computer vision }
  - { zh: 深度學習, en: Deep learning }
  - { zh: 機器學習, en: Machine learning }
skills:
  - group: { zh: 機器學習, en: Machine learning }
    items: [PyTorch, TensorFlow, LoRA, Model distillation]
  - group: { zh: 電腦視覺, en: Computer vision }
    items: [MediaPipe, OpenCV, CNN, Vision transformer]
  - group: { zh: 系統, en: Systems }
    items: [Flask, Socket.IO, MongoDB]
  - group: { zh: 工具, en: Tools }
    items: [Python, Git, Arduino]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai
  - label: { zh: Google Scholar, en: Google Scholar }
    url: https://scholar.google.com/citations?user=9VRL85sAAAAJ
  - label: { zh: ORCID, en: ORCID }
    url: https://orcid.org/0009-0006-3031-2373
  - label: { zh: LinkedIn, en: LinkedIn }
    url: https://www.linkedin.com/in/xiaobai1221/
  - label: { zh: Hugging Face, en: Hugging Face }
    url: https://huggingface.co/XiaoBai1221
portrait: /images/portrait-960.webp
---
```

- [ ] **Step 5: 執行測試與 Astro 檢查**

Run:

```bash
npm test
npm run check
```

Expected: tests PASS; content schema accepts the profile.

---

### Task 4: 填入 7 篇著作、6 個專案與時間軸內容

**Files:**

- Create: `src/content/publications/cvpr-2027-selective-action-anticipation.md`
- Create: `src/content/publications/tanet-2026-rad-dino.md`
- Create: `src/content/publications/gate-before-generate.md`
- Create: `src/content/publications/pushing-frozen-cxr-foundation-model.md`
- Create: `src/content/publications/rf-detr-large-pcb.md`
- Create: `src/content/publications/ncwia-2025-smart-glasses-sign-language.md`
- Create: `src/content/publications/itaoi-2025-llm-sign-language.md`
- Create: `src/content/projects/signar.md`
- Create: `src/content/projects/multi-signview.md`
- Create: `src/content/projects/2026-aiot.md`
- Create: `src/content/projects/realtime-translator-avatar-live.md`
- Create: `src/content/projects/bloomwareapp.md`
- Create: `src/content/projects/neonsynth.md`
- Create: `src/content/timeline/ntou-master.md`
- Create: `src/content/timeline/mcu-bachelor.md`
- Create: `src/content/timeline/nsc-student-research.md`
- Create: `src/content/timeline/ncu-competition-2025.md`
- Create: `src/content/timeline/nchu-innovation-award-2025.md`
- Modify: `scripts/content.test.mjs`

**Interfaces:**

- Consumes: Task 3 schemas.
- Produces: exactly 7 publication entries, exactly 6 project entries, exactly 5 timeline entries.
- Produces: 5 publications with `featured: true`; all 6 projects featured.

- [ ] **Step 1: 擴充內容測試**

Append to `scripts/content.test.mjs`：

```js
test('first release contains the approved content counts', () => {
  assert.equal(entries('publications').length, 7);
  assert.equal(entries('projects').length, 6);
  assert.equal(entries('timeline').length, 5);
  assert.equal(entries('publications').filter(({ data }) => data.featured).length, 5);
  assert.equal(entries('projects').filter(({ data }) => data.featured).length, 6);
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
```

- [ ] **Step 2: 執行測試確認失敗**

Run:

```bash
npm test
```

Expected: FAIL because only the site collection exists.

- [ ] **Step 3: 建立 7 篇 publication 檔案**

`src/content/publications/cvpr-2027-selective-action-anticipation.md`：

```md
---
slug: cvpr-2027-selective-action-anticipation
featured: true
status: submission
year: 2026
lastUpdated: '2026-11-29'
date: '2026-11-11'
title:
  zh: 何時可信賴未來：選擇性動作預測的錨定可靠性估計
  en: "Knowing When to Trust the Future: Anchored Reliability Estimation for Selective Action Anticipation"
authors:
  - { name: Abhishek Yadav, isSelf: false }
  - { name: Ci-Wei Lan, isSelf: false }
  - { name: Tung-Chu Bai, isSelf: true }
  - { name: Chuan-Yuan Xiao, isSelf: false }
venue:
  zh: CVPR 2027 會議投稿
  en: CVPR 2027 Conference Submission
summary:
  zh: 研究選擇性動作預測中的錨定可靠性估計，探討何時可信賴模型對未來動作的預測。
  en: Studies anchored reliability estimation for selective action anticipation, examining when predictions about future actions can be trusted.
source:
  label: { zh: OpenReview, en: OpenReview }
  url: https://openreview.net/forum?id=Nl2rPyvNdE
links:
  - label: { zh: OpenReview, en: OpenReview }
    url: https://openreview.net/forum?id=Nl2rPyvNdE
tags: [Reliability estimation, Action anticipation]
---
```

`src/content/publications/tanet-2026-rad-dino.md`：

```md
---
slug: tanet-2026-rad-dino
featured: true
status: conference-paper
year: 2026
lastUpdated: '2026-11-29'
date: '2026-10-29'
title:
  zh: 結合 RAD-DINO 特徵蒸餾之胸腔 X 光影像辨識並進行疾病分類預測系統研究
  en: Chest X-ray Recognition and Disease Classification with RAD-DINO Feature Distillation
authors:
  - { name: Yu-Xuan Chen, isSelf: false }
  - { name: Tung-Chu Bai, isSelf: true }
  - { name: Sheng-Cheng Yeh, isSelf: false }
venue:
  zh: 2026 臺灣網際網路研討會暨國際計算機會議
  en: 2026 Taiwan Network Conference and International Computer Conference
summary:
  zh: 結合 RAD-DINO 特徵蒸餾，研究胸腔 X 光影像辨識與疾病分類預測。
  en: Investigates RAD-DINO feature distillation for chest X-ray recognition and disease classification.
source:
  label: { zh: 論文 PDF, en: Paper PDF }
  url: https://drive.google.com/file/d/1MHroaHaJiHNHxy_IvSAeza_h8boR5hpJ/view
links:
  - label: { zh: 論文 PDF, en: Paper PDF }
    url: https://drive.google.com/file/d/1MHroaHaJiHNHxy_IvSAeza_h8boR5hpJ/view
tags: [Chest X-ray, Feature distillation, Medical imaging]
---
```

`src/content/publications/gate-before-generate.md`：

```md
---
slug: gate-before-generate
featured: true
status: preprint
year: 2026
lastUpdated: '2026-11-29'
date: '2026-08-12'
title:
  zh: Gate-Before-Generate：胸腔 X 光報告生成之輸出存在性路由雙層架構
  en: "Gate-Before-Generate: A Dual-Layer Architecture for Output-Presence Routing in Chest X-ray Report Generation"
authors:
  - { name: Tung-Chu Bai, isSelf: true }
  - { name: Sheng-Cheng Yeh, isSelf: false }
venue:
  zh: 預印本
  en: Preprint
summary:
  zh: 提出雙層架構，在胸腔 X 光報告生成前進行輸出存在性路由。
  en: Proposes a dual-layer architecture for output-presence routing before chest X-ray report generation.
source:
  label: { zh: DOI, en: DOI }
  url: https://doi.org/10.64898/2026.08.11.26360223
links:
  - label: { zh: DOI, en: DOI }
    url: https://doi.org/10.64898/2026.08.11.26360223
tags: [Report generation, Chest X-ray, Routing]
---
```

`src/content/publications/pushing-frozen-cxr-foundation-model.md`：

```md
---
slug: pushing-frozen-cxr-foundation-model
featured: true
status: preprint
year: 2026
lastUpdated: '2026-11-29'
date: '2026-08-11'
title:
  zh: 推進凍結胸腔 X 光基礎模型：NIH ChestX-ray14 上的 LoRA 部分微調與模型條件標籤翻轉敏感性分析
  en: "Pushing a Frozen CXR Foundation Model: A LoRA Partial-Fine-Tuning Study on NIH ChestX-ray14 with a Model-Conditional Label-Flip Sensitivity Analysis"
authors:
  - { name: Tung-Chu Bai, isSelf: true }
  - { name: Sheng-Cheng Yeh, isSelf: false }
venue:
  zh: 預印本
  en: Preprint
summary:
  zh: 在 NIH ChestX-ray14 上研究凍結基礎模型的 LoRA 部分微調，以及模型條件標籤翻轉敏感性。
  en: Studies LoRA partial fine-tuning of a frozen chest X-ray foundation model on NIH ChestX-ray14 and model-conditional label-flip sensitivity.
source:
  label: { zh: DOI, en: DOI }
  url: https://doi.org/10.64898/2026.08.08.26360020
links:
  - label: { zh: DOI, en: DOI }
    url: https://doi.org/10.64898/2026.08.08.26360020
tags: [LoRA, Foundation model, Label noise]
---
```

`src/content/publications/rf-detr-large-pcb.md`：

```md
---
slug: rf-detr-large-pcb
featured: true
status: preprint
year: 2026
lastUpdated: '2026-11-29'
date: '2026-08-05'
title:
  zh: RF-DETR-Large 九類 PCB 表面缺陷檢測：DsPCBSD+ 上三階段延續訓練的實證評估
  en: "RF-DETR-Large for Nine-Class PCB Surface Defect Detection: An Empirical Evaluation of RF-DETR-Large on DsPCBSD+ with Three-Stage Continuation Training"
authors:
  - { name: Tung-Chu Bai, isSelf: true }
  - { name: Sheng-Cheng Yeh, isSelf: false }
venue:
  zh: 預印本
  en: Preprint
summary:
  zh: 以三階段延續訓練評估 RF-DETR-Large 在 DsPCBSD+ 九類 PCB 表面缺陷檢測上的表現。
  en: Evaluates RF-DETR-Large on nine-class PCB surface defect detection with a three-stage continuation training recipe.
source:
  label: { zh: DOI, en: DOI }
  url: https://doi.org/10.31224/7855
links:
  - label: { zh: DOI, en: DOI }
    url: https://doi.org/10.31224/7855
tags: [Object detection, PCB defects, RF-DETR]
---
```

`src/content/publications/ncwia-2025-smart-glasses-sign-language.md`：

```md
---
slug: ncwia-2025-smart-glasses-sign-language
featured: false
status: conference-paper
year: 2025
lastUpdated: '2026-11-29'
date: '2025-07-11'
title:
  zh: 結合大型語言模型與深度學習之智慧眼鏡手語辨識系統
  en: Smart-Glasses Sign-Language Recognition Combining Large Language Models and Deep Learning
authors:
  - { name: Tung-Chu Bai, isSelf: true }
  - { name: Sheng-Cheng Yeh, isSelf: false }
venue:
  zh: 第十五屆網路智能與應用研討會
  en: The 15th Network Intelligence and Applications Workshop
summary:
  zh: 結合大型語言模型與深度學習，開發智慧眼鏡手語辨識系統。
  en: Develops a smart-glasses sign-language recognition system that combines large language models and deep learning.
source:
  label: { zh: 會議資訊, en: Conference information }
  url: https://web.archive.org/web/20250512202020/https://ncwia.org.tw/
links:
  - label: { zh: 會議資訊, en: Conference information }
    url: https://web.archive.org/web/20250512202020/https://ncwia.org.tw/
tags: [Sign language, Smart glasses, Large language model]
---
```

`src/content/publications/itaoi-2025-llm-sign-language.md`：

```md
---
slug: itaoi-2025-llm-sign-language
featured: false
status: conference-paper
year: 2025
lastUpdated: '2026-11-29'
date: '2025-05-23'
title:
  zh: 基於深度學習模型並結合 LLM 之手語短句辨識系統研發
  en: Short-Sentence Sign-Language Recognition Combining Deep Learning and Large Language Models
authors:
  - { name: Tung-Chu Bai, isSelf: true }
  - { name: Sheng-Cheng Yeh, isSelf: false }
  - { name: Yu-Chen Tang, isSelf: false }
venue:
  zh: 第廿三屆離島資訊技術與應用研討會
  en: The 23rd International Conference on Information Technology and Ocean Applications
summary:
  zh: 結合深度學習模型與大型語言模型，研發手語短句辨識系統。
  en: Develops short-sentence sign-language recognition by combining deep learning models with large language models.
source:
  label: { zh: 會議議程, en: Conference program }
  url: https://web.archive.org/web/20250523232202/https://itaoi2025.gms.npu.edu.tw/%E8%AD%B0%E7%A8%8B/%E8%AD%B0%E7%A8%8B%E8%A6%8F%E5%8A%83
links:
  - label: { zh: 會議議程, en: Conference program }
    url: https://web.archive.org/web/20250523232202/https://itaoi2025.gms.npu.edu.tw/%E8%AD%B0%E7%A8%8B/%E8%AD%B0%E7%A8%8B%E8%A6%8F%E5%8A%83
tags: [Sign language, Large language model, Sequence modeling]
---
```

- [ ] **Step 4: 建立 6 個 project 檔案**

`src/content/projects/signar.md`：

```md
---
slug: signar
featured: true
category: systems
status: deployed
year: 2025
title: SignAR
tagline:
  zh: 從手語影片到翻譯句子的端到端服務。
  en: An end-to-end service from sign-language video to translated sentences.
problem:
  zh: 需要把手語影片轉成可理解的句子與翻譯，兼顧肢體裁剪、時序建模與語言生成。
  en: Convert sign-language video into understandable sentences and translations while handling body cropping, temporal modeling, and language generation.
approach:
  zh: 使用 MediaPipe 裁切、ResNet 與骨架特徵滑動窗口、BiGRU 推論，再交由 LLM 組句與翻譯。
  en: Uses MediaPipe cropping, ResNet with skeletal sliding-window features, BiGRU inference, and an LLM for sentence generation and translation.
outcome:
  zh: 支援 15 個詞彙，並已部署上線。
  en: Supports a 15-word vocabulary and has been deployed.
role:
  zh: 負責系統設計、模型訓練、推論管線與部署整合。
  en: Responsible for system design, model training, inference pipeline, and deployment integration.
stack: [Python, MediaPipe, ResNet, BiGRU, LLM]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/SignAR
---
```

`src/content/projects/multi-signview.md`：

```md
---
slug: multi-signview
featured: true
category: research
status: design-study
year: 2025
title: Multi_SignView
tagline:
  zh: 面向 Rokid 眼鏡的多模態手語辨識前置研究。
  en: Multimodal sign-language recognition research for Rokid smart glasses.
problem:
  zh: 智慧眼鏡需要結合多種感測訊號，才能在不確定環境中辨識手語單詞。
  en: Smart glasses need multiple sensing modalities to recognize sign-language words in uncertain environments.
approach:
  zh: 使用 MS-ASL 與 WLASL 篩選 30 個高樣本數單詞，整理光流、骨架、音訊與文字特徵。
  en: Uses MS-ASL and WLASL to select 30 high-sample words and prepare optical-flow, skeletal, audio, and text features.
outcome:
  zh: 目前為技術構想、設計文件與前置特徵資料，尚無可執行程式。
  en: Currently a technical concept, design documentation, and preprocessing dataset; no runnable program yet.
role:
  zh: 負責資料篩選、特徵管線設計與研究構想整理。
  en: Responsible for data selection, feature-pipeline design, and research documentation.
stack: [Python, MS-ASL, WLASL, Optical flow, Skeleton features]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/Multi_SignView
---
```

`src/content/projects/2026-aiot.md`：

```md
---
slug: 2026-aiot
featured: true
category: systems
status: research-prototype
year: 2026
title: 2026_AIoT
tagline:
  zh: 聲紋辨識與 IoTtalk 邊緣裝置聯動。
  en: Speaker recognition integrated with IoTtalk edge devices.
problem:
  zh: 語音輸入常受環境噪聲影響，且辨識結果需要安全地觸發邊緣裝置動作。
  en: Speech input is affected by environmental noise, and recognition results must safely trigger edge-device actions.
approach:
  zh: 結合 ECAPA-TDNN、雙門檻 VAD 與頻譜減法降噪，並進行消融實驗。
  en: Combines ECAPA-TDNN, dual-threshold VAD, and spectral-subtraction noise reduction with ablation experiments.
outcome:
  zh: 完成聲紋辨識與邊緣聯動原型及降噪消融設計。
  en: Completed a speaker-recognition and edge-integration prototype with noise-reduction ablations.
role:
  zh: 負責聲紋模型、VAD／降噪管線與 IoTtalk 整合。
  en: Responsible for the speaker model, VAD/noise-reduction pipeline, and IoTtalk integration.
stack: [Python, ECAPA-TDNN, VAD, IoTtalk]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/2026_AIoT
---
```

`src/content/projects/realtime-translator-avatar-live.md`：

```md
---
slug: realtime-translator-avatar-live
featured: true
category: systems
status: research-prototype
year: 2026
title: realtime-translator-avatar-live
tagline:
  zh: 按住說話的即時多語言翻譯與聲音驅動角色。
  en: Push-to-talk real-time translation with audio-driven avatars.
problem:
  zh: 即時翻譯需要兼顧低延遲操作、多語言輸出與自然的虛擬角色回饋。
  en: Real-time translation must balance low-latency interaction, multilingual output, and natural avatar feedback.
approach:
  zh: 以 Flask、Socket.IO 與 AudioWorklet 橋接瀏覽器麥克風與 Gemini Live API，並用音量驅動口型。
  en: Bridges the browser microphone and Gemini Live API with Flask, Socket.IO, and AudioWorklet, using audio volume to drive lip-sync.
outcome:
  zh: 完成可按鍵說話的即時翻譯介面與多語言角色原型。
  en: Completed a push-to-talk translation interface and multilingual avatar prototype.
role:
  zh: 負責前後端即時通訊、音訊處理與角色驅動整合。
  en: Responsible for real-time client/server communication, audio processing, and avatar integration.
stack: [Python, Flask, Socket.IO, AudioWorklet, Gemini Live]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/realtime-translator-avatar-live
---
```

`src/content/projects/bloomwareapp.md`：

```md
---
slug: bloomwareapp
featured: true
category: team
status: team-project
year: 2026
title: BloomWareApp
tagline:
  zh: 團隊語音助理「小花」：聲紋登入、情感分析與長期記憶。
  en: BloomWare, a team voice assistant with speaker login, emotion analysis, and long-term memory.
problem:
  zh: 日常助理需要辨識使用者、理解情緒，並跨對話保留個人化資訊。
  en: A daily assistant needs to identify users, understand emotion, and retain personalized information across conversations.
approach:
  zh: 結合聲紋登入、情感分析、MCP 生活功能與 Firestore 長期記憶。
  en: Combines speaker verification, emotion analysis, MCP life functions, and Firestore long-term memory.
outcome:
  zh: 完成銘傳大學團隊專題原型；授權與成果歸屬仍需依團隊確認。
  en: Completed a Ming Chuan University team-project prototype; licensing and ownership remain subject to team confirmation.
role:
  zh: 團隊專題成員，負責個人化 Agent 與聲紋辨識相關整合。
  en: Team-project member responsible for personalized-agent and speaker-recognition integration.
stack: [Python, Speaker verification, Emotion analysis, MCP, Firestore]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/BloomWareApp
---
```

`src/content/projects/neonsynth.md`：

```md
---
slug: neonsynth
featured: true
category: creative
status: prototype
year: 2026
title: neonsynth
tagline:
  zh: 無建置流程的 Web Audio 合成器與 16 步鼓機。
  en: A build-free Web Audio synthesizer and 16-step drum machine.
problem:
  zh: 創意編程作品需要在不依賴框架的情況下，提供可立即操作的音樂介面。
  en: A creative-coding project needs an immediately playable music interface without a framework dependency.
approach:
  zh: 以單檔 HTML 實作 Web Audio 合成、步進音序與鍵盤操作。
  en: Implements Web Audio synthesis, step sequencing, and keyboard interaction in a single HTML file.
outcome:
  zh: 完成可直接在瀏覽器操作的合成器與鼓機原型。
  en: Completed a browser-playable synthesizer and drum-machine prototype.
role:
  zh: 負責介面、音訊引擎與互動設計。
  en: Responsible for the interface, audio engine, and interaction design.
stack: [HTML, CSS, JavaScript, Web Audio API]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/neonsynth
---
```

- [ ] **Step 5: 建立 5 個 timeline 檔案**

`src/content/timeline/ntou-master.md`：

```md
---
slug: ntou-master
kind: education
date: '2026-09'
title:
  zh: 資訊工程學系碩士班
  en: Master of Science in Computer Science and Engineering
organization:
  zh: 國立臺灣海洋大學
  en: National Taiwan Ocean University
description:
  zh: 研究電腦視覺、深度學習與機器學習。
  en: Research in computer vision, deep learning, and machine learning.
---
```

`src/content/timeline/mcu-bachelor.md`：

```md
---
slug: mcu-bachelor
kind: education
date: '2022-09'
endDate: '2026-06'
title:
  zh: 應用人工智慧學系學士
  en: Bachelor of Applied Artificial Intelligence
organization:
  zh: 銘傳大學
  en: Ming Chuan University
description:
  zh: 完成應用人工智慧學士學業，並投入手語辨識與個人化 AI Agent 專題。
  en: Completed undergraduate studies in applied AI and worked on sign-language recognition and personalized AI Agent projects.
---
```

`src/content/timeline/nsc-student-research.md`：

```md
---
slug: nsc-student-research
kind: research
date: '2025-07-01'
endDate: '2026-02-28'
title:
  zh: 國科會大專生研究計畫
  en: National Science and Technology Council Student Research Project
organization:
  zh: 獨立主持與執行
  en: Independent principal investigator
description:
  zh: 題目為「基於深度學習模型並結合 LLM 之手語短句辨識系統研發」，負責系統設計、模型訓練與實作。
  en: Project on short-sentence sign-language recognition combining deep learning and LLMs; responsible for system design, model training, and implementation.
---
```

`src/content/timeline/ncu-competition-2025.md`：

```md
---
slug: ncu-competition-2025
kind: award
date: '2025'
title:
  zh: 全國大專校院智慧創新暨跨域整合創作競賽決賽入選
  en: Finalist, National Intercollegiate Smart Innovation and Cross-Disciplinary Creation Competition
organization:
  zh: 國立中央大學資訊工程學系
  en: Department of Computer Science and Engineering, National Central University
description:
  zh: "作品「Sight & Sign: Swift Hands, Sharp Eyes」進入決賽，擔任隊長。"
  en: "“Sight & Sign: Swift Hands, Sharp Eyes” reached the finals; served as team leader."
---
```

`src/content/timeline/nchu-innovation-award-2025.md`：

```md
---
slug: nchu-innovation-award-2025
kind: award
date: '2025'
title:
  zh: 全國大專院校產學創新實作競賽最佳創新獎
  en: Best Innovation Award, National Intercollegiate Industry–Academia Innovation Competition
organization:
  zh: 國立彰化師範大學
  en: National Changhua University of Education
description:
  zh: 作品「Sign耳唯啞」獲得最佳創新獎，擔任隊長。
  en: “Sign耳唯啞” received the Best Innovation Award; served as team leader.
---
```

- [ ] **Step 6: 執行內容測試與型別檢查**

Run:

```bash
npm test
npm run check
```

Expected: 7 publications、6 projects、5 timeline entries；all bilingual fields valid；CVPR status remains `submission`；BloomWareApp remains a team project.

---

### Task 5: 內容查詢、排序與 SEO 純函式

**Files:**

- Create: `src/lib/data.ts`
- Create: `src/lib/content.ts`
- Create: `scripts/data.test.mjs`

**Interfaces:**

- Produces: `sortByDateDesc<T extends { data: { date: string } }>(items: T[]): T[]`。
- Produces: `sortPublications<T extends { data: { featured: boolean; date: string } }>(items: T[]): T[]`，先依精選、再依日期排序。
- Produces: `getLocalized(value: { zh?: string; en?: string } | undefined, lang: Lang): string`，缺少翻譯時回退英文。
- Produces: `formatISODate(date: string, lang: Lang): string`。
- Produces: `getSite()`、`getPublications()`、`getFeaturedPublications()`、`getProjects()`、`getTimeline()`。
- Produces: `buildPersonJsonLd(site: PersonJsonLdInput): object`。

- [ ] **Step 1: 撰寫失敗測試**

`scripts/data.test.mjs`：

```js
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
```

- [ ] **Step 2: 執行測試確認失敗**

Run:

```bash
npm test
```

Expected: FAIL because `src/lib/data.ts` does not exist.

- [ ] **Step 3: 實作純函式**

`src/lib/data.ts`：

```ts
import type { Lang } from '../i18n/utils';

export function sortByDateDesc<T extends { data: { date: string } }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.data.date.localeCompare(a.data.date));
}

export function sortPublications<T extends { data: { featured: boolean; date: string } }>(items: T[]): T[] {
  return [...items].sort((a, b) =>
    Number(b.data.featured) - Number(a.data.featured) || b.data.date.localeCompare(a.data.date)
  );
}

export function getLocalized(value: { zh?: string; en?: string } | undefined, lang: Lang): string {
  if (!value) return '';
  return value[lang]?.trim() || value.en?.trim() || value.zh?.trim() || '';
}

export function formatISODate(date: string, lang: Lang): string {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return date;
  if (lang === 'zh') return `${year} 年 ${month} 月 ${day} 日`;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[month - 1]} ${day}, ${year}`;
}

export interface PersonJsonLdInput {
  name: { zh?: string; en?: string };
  role: { zh?: string; en?: string };
  url: string;
  links: Array<{ url: string }>;
}

export function buildPersonJsonLd(site: PersonJsonLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name.zh || site.name.en || '',
    alternateName: site.name.en,
    jobTitle: site.role.en || site.role.zh || '',
    url: site.url,
    sameAs: site.links.map((link) => link.url),
  };
}
```

- [ ] **Step 4: 建立 Content Collections 查詢層**

`src/lib/content.ts`：

```ts
import { getCollection } from 'astro:content';
import { sortByDateDesc, sortPublications } from './data';

export async function getSite() {
  const entries = await getCollection('site');
  if (entries.length !== 1) throw new Error(`Expected one site profile, received ${entries.length}`);
  return entries[0];
}

export async function getPublications() {
  return sortPublications(await getCollection('publications'));
}

export async function getFeaturedPublications() {
  return (await getPublications()).filter((entry) => entry.data.featured);
}

export async function getProjects() {
  return (await getCollection('projects')).sort((a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title));
}

export async function getTimeline() {
  return sortByDateDesc(await getCollection('timeline'));
}
```

- [ ] **Step 5: 執行測試與型別檢查**

Run:

```bash
npm test
npm run check
```

Expected: tests PASS; no TypeScript errors.

---

### Task 6: 共用版面元件與可存取導覽

**Files:**

- Modify: `src/layouts/BaseLayout.astro`
- Create: `src/components/Header.astro`
- Create: `src/components/Footer.astro`
- Create: `src/components/LanguageSwitcher.astro`
- Create: `src/components/SocialLinks.astro`
- Create: `src/components/SectionHeading.astro`
- Create: `src/components/TagList.astro`
- Modify: `src/styles/global.css`

**Interfaces:**

- `Header` props `{ lang: Lang; currentPath: string }`。
- `Footer` props `{ lang: Lang }`。
- `LanguageSwitcher` props `{ lang: Lang; currentPath: string }`。
- `SocialLinks` props `{ lang: Lang; links: Array<{ label: { zh: string; en: string }; url: string }> }`。
- `SectionHeading` props `{ eyebrow: string; title: string; description?: string; id: string; level?: 1 | 2 }`。
- `TagList` props `{ tags: string[] }`。

- [ ] **Step 1: 建立語言切換元件**

`src/components/LanguageSwitcher.astro`：

```astro
---
import { ui } from '../i18n/ui';
import { useTranslatedPath, type Lang } from '../i18n/utils';
interface Props { lang: Lang; currentPath: string }
const { lang, currentPath } = Astro.props;
const route = currentPath.replace(/^\/(zh|en)(?=\/|$)/, '') || '/';
const links = [
  { lang: 'zh' as const, label: '中文' },
  { lang: 'en' as const, label: 'EN' },
];
---
<nav class="language-switcher" aria-label={lang === 'zh' ? '語言' : 'Language'}>
  {links.map((link) => (
    <a
      href={useTranslatedPath(route, link.lang)}
      hreflang={link.lang === 'zh' ? 'zh-Hant' : 'en'}
      aria-current={link.lang === lang ? 'true' : undefined}
    >{link.label}</a>
  ))}
</nav>
```

- [ ] **Step 2: 建立 Header 與手機導覽**

`src/components/Header.astro`：

```astro
---
import { ui } from '../i18n/ui';
import { useTranslatedPath, type Lang } from '../i18n/utils';
import LanguageSwitcher from './LanguageSwitcher.astro';
interface Props { lang: Lang; currentPath: string }
const { lang, currentPath } = Astro.props;
const labels = ui[lang];
const items = [
  { href: '/', label: labels.nav.home },
  { href: '/publications/', label: labels.nav.publications },
  { href: '/projects/', label: labels.nav.projects },
  { href: '/about/', label: labels.nav.about },
];
---
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href={useTranslatedPath('/', lang)} aria-label={lang === 'zh' ? '白東衢首頁' : 'Tung-Chu Bai homepage'}>
      <span class="brand-mark">白</span>
      <span>{lang === 'zh' ? '白東衢' : 'Tung-Chu Bai'}</span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation">
      <span class="nav-toggle-label">{lang === 'zh' ? '選單' : 'Menu'}</span>
    </button>
    <nav id="primary-navigation" class="primary-navigation" aria-label={lang === 'zh' ? '主要導覽' : 'Primary navigation'}>
      {items.map((item) => {
        const href = useTranslatedPath(item.href, lang);
        const active = currentPath === href || (item.href !== '/' && currentPath.startsWith(href));
        return <a href={href} aria-current={active ? 'page' : undefined}>{item.label}</a>;
      })}
    </nav>
    <LanguageSwitcher lang={lang} currentPath={currentPath} />
  </div>
  <script>
    const button = document.querySelector<HTMLButtonElement>('.nav-toggle');
    const nav = document.querySelector<HTMLElement>('#primary-navigation');
    const close = () => {
      button?.setAttribute('aria-expanded', 'false');
      nav?.removeAttribute('data-open');
    };
    button?.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      nav?.toggleAttribute('data-open', !expanded);
    });
    nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav?.hasAttribute('data-open')) {
        close();
        button?.focus();
      }
    });
  </script>
</header>
```

- [ ] **Step 3: 建立 SocialLinks、SectionHeading、TagList**

`src/components/SocialLinks.astro`：

```astro
import type { Lang } from '../i18n/utils';
interface Props { lang: Lang; links: Array<{ label: { zh: string; en: string }; url: string }> }
const { lang, links } = Astro.props;
---
<ul class="social-links">
  {links.map((link) => (
    <li><a href={link.url} target="_blank" rel="noreferrer">{link.label[lang]}</a></li>
  ))}
</ul>
```

`src/components/SectionHeading.astro`：

```astro
interface Props { eyebrow: string; title: string; description?: string; id: string; level?: 1 | 2 }
const { eyebrow, title, description, id, level = 2 } = Astro.props;
---
<header class="section-heading">
  <p class="eyebrow">{eyebrow}</p>
  {level === 1 ? <h1 id={id}>{title}</h1> : <h2 id={id}>{title}</h2>}
  {description && <p class="section-description">{description}</p>}
</header>
```

`src/components/TagList.astro`：

```astro
interface Props { tags: string[]; label?: string }
const { tags, label = 'Topics' } = Astro.props;
---
<ul class="tag-list" aria-label={label}>
  {tags.map((tag) => <li>{tag}</li>)}
</ul>
```

- [ ] **Step 4: 建立 Footer 並更新 BaseLayout head**

`src/components/Footer.astro`：

```astro
import { ui } from '../i18n/ui';
import { useTranslatedPath, type Lang } from '../i18n/utils';
interface Props { lang: Lang }
const { lang } = Astro.props;
const labels = ui[lang];
---
<footer class="site-footer">
  <div class="container footer-inner">
    <p>© {new Date().getFullYear()} Tung-Chu Bai / 白東衢</p>
    <nav aria-label={lang === 'zh' ? '頁尾導覽' : 'Footer navigation'}>
      <a href={useTranslatedPath('/publications/', lang)}>{labels.nav.publications}</a>
      <a href={useTranslatedPath('/projects/', lang)}>{labels.nav.projects}</a>
      <a href="https://orcid.org/0009-0006-3031-2373" target="_blank" rel="noreferrer">ORCID</a>
    </nav>
  </div>
</footer>
```

Update `BaseLayout.astro` by adding these frontmatter imports and values:

```ts
import { getSite } from '../lib/content';
import { buildPersonJsonLd } from '../lib/data';

const site = await getSite();
const personSchema = buildPersonJsonLd({
  name: site.data.name,
  role: site.data.role,
  url: canonical,
  links: site.data.links,
});
```

Add these tags inside `<head>`:

```astro
<meta name="theme-color" content="#F4F1EA" />
<meta property="og:locale" content={lang === 'zh' ? 'zh_TW' : 'en_US'} />
<script type="application/ld+json" set:text={JSON.stringify(personSchema)} />
```

- [ ] **Step 5: 加入導覽與共用元件樣式**

Append to `src/styles/global.css`：

```css
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--paper) 94%, transparent);
  backdrop-filter: blur(12px);
}
.header-inner { display: flex; align-items: center; gap: 1.5rem; min-height: 4.5rem; }
.brand { display: inline-flex; align-items: center; gap: 0.65rem; min-height: 44px; color: var(--ink); font-family: var(--font-serif); font-weight: 700; text-decoration: none; }
.brand-mark { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 50%; background: var(--teal); color: var(--surface); }
.primary-navigation { display: flex; gap: 1.25rem; margin-left: auto; }
.primary-navigation a { display: inline-flex; align-items: center; min-height: 44px; color: var(--ink); text-decoration: none; font-size: 0.92rem; }
.primary-navigation a[aria-current="page"] { color: var(--teal); font-weight: 700; }
.language-switcher { display: flex; gap: 0.35rem; }
.language-switcher a { display: inline-flex; align-items: center; min-height: 44px; padding: 0.35rem 0.65rem; border-radius: 999px; font-size: 0.82rem; text-decoration: none; }
.language-switcher a[aria-current="true"] { background: var(--teal); color: var(--surface); }
.nav-toggle { display: none; min-width: 44px; min-height: 44px; border: 1px solid var(--line); background: transparent; color: var(--ink); }
.section-heading { max-width: 46rem; margin-bottom: 2.5rem; }
.section-heading h1, .section-heading h2 { margin: 0.35rem 0 0.75rem; }
.section-description { color: var(--muted); }
.tag-list { display: flex; flex-wrap: wrap; gap: 0.45rem; padding: 0; list-style: none; }
.tag-list li { padding: 0.25rem 0.6rem; border: 1px solid var(--line); border-radius: 999px; color: var(--muted); font-size: 0.76rem; }
.social-links { display: flex; flex-wrap: wrap; gap: 0.75rem 1.25rem; padding: 0; list-style: none; }
.social-links a { display: inline-flex; align-items: center; min-height: 44px; }
.site-footer { border-top: 1px solid var(--line); padding-block: 2rem; color: var(--muted); font-size: 0.88rem; }
.footer-inner { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.footer-inner nav { display: flex; gap: 1rem; flex-wrap: wrap; }
.footer-inner nav a { display: inline-flex; align-items: center; min-height: 44px; }
@media (max-width: 767px) {
  .header-inner { flex-wrap: wrap; padding-block: 0.65rem; gap: 0.75rem; }
  .brand { order: 0; }
  .nav-toggle { display: inline-flex; align-items: center; justify-content: center; order: 1; margin-left: auto; }
  .language-switcher { order: 2; margin-left: 0; }
  .primary-navigation { display: none; order: 3; width: 100%; flex-direction: column; margin: 0; padding-bottom: 0.75rem; }
  .primary-navigation[data-open] { display: flex; }
  .primary-navigation a { padding-block: 0.65rem; }
}
```

- [ ] **Step 6: 建置驗證**

Run:

```bash
npm run check
npm run build
```

Expected: no type errors; build succeeds.

---

### Task 7: 首頁、Hero、研究主軸與精選卡片

**Files:**

- Create: `src/components/Hero.astro`
- Create: `src/components/ResearchFocus.astro`
- Create: `src/components/PublicationCard.astro`
- Create: `src/components/ProjectCard.astro`
- Create: `src/components/Timeline.astro`
- Create: `src/components/ProjectsGrid.astro`
- Create: `src/pages/[lang]/index.astro`
- Modify: `src/styles/global.css`

**Interfaces:**

- `Hero` props `{ lang: Lang; site: CollectionEntry<'site'> }`。
- `PublicationCard` props `{ lang: Lang; publication: CollectionEntry<'publications'>; headingLevel?: 2 | 3 }`。
- `ProjectCard` props `{ lang: Lang; project: CollectionEntry<'projects'>; headingLevel?: 2 | 3 }`。
- `ProjectsGrid` props `{ lang: Lang; projects: CollectionEntry<'projects'>[]; headingLevel?: 2 | 3 }`。
- `Timeline` props `{ lang: Lang; entries: CollectionEntry<'timeline'>[] }`。
- Home route params `{ lang: Lang }`.

- [ ] **Step 1: 建立 PublicationCard**

`src/components/PublicationCard.astro`：

```astro
import type { CollectionEntry } from 'astro:content';
import { ui } from '../i18n/ui';
import { useTranslatedPath, type Lang } from '../i18n/utils';
import { formatISODate } from '../lib/data';
import TagList from './TagList.astro';
interface Props { lang: Lang; publication: CollectionEntry<'publications'>; headingLevel?: 2 | 3 }
const { lang, publication, headingLevel = 3 } = Astro.props;
const data = publication.data;
const labels = ui[lang];
const href = useTranslatedPath(`/publications/${data.slug}/`, lang);
---
<article class="publication-card">
  <div class="publication-meta">
    <span>{data.year}</span>
    <span class="status-label">{labels.publications.status[data.status]}</span>
  </div>
  {headingLevel === 2 ? <h2><a href={href}>{data.title[lang]}</a></h2> : <h3><a href={href}>{data.title[lang]}</a></h3>}
  <p class="authors">
    {data.authors.map((author, index) => (
      <span>{index > 0 && ' · '}{author.isSelf ? <strong>{author.name}</strong> : author.name}</span>
    ))}
  </p>
  <p class="venue">{data.venue[lang]}</p>
  <p>{data.summary[lang]}</p>
  <TagList tags={data.tags} label={labels.common.topics} />
  <div class="card-links">
    <a href={href}>{labels.common.viewPaper}</a>
    {data.links[0] && <a href={data.links[0].url} target="_blank" rel="noreferrer">{data.links[0].label[lang]}</a>}
  </div>
  <time datetime={data.date} hidden>{formatISODate(data.date, lang)}</time>
</article>
```

- [ ] **Step 2: 建立 ProjectCard 與 ProjectsGrid**

`src/components/ProjectCard.astro`：

```astro
import type { CollectionEntry } from 'astro:content';
import { ui } from '../i18n/ui';
import { useTranslatedPath, type Lang } from '../i18n/utils';
import TagList from './TagList.astro';
interface Props { lang: Lang; project: CollectionEntry<'projects'>; headingLevel?: 2 | 3 }
const { lang, project, headingLevel = 3 } = Astro.props;
const data = project.data;
const labels = ui[lang];
const href = useTranslatedPath(`/projects/${data.slug}/`, lang);
---
<article class="project-card" data-category={data.category}>
  <div class="project-card-top">
    <span class="eyebrow">{labels.projects.categories[data.category]}</span>
    <span>{data.year} · {labels.projects.status[data.status]}</span>
  </div>
  {headingLevel === 2 ? <h2><a href={href}>{data.title}</a></h2> : <h3><a href={href}>{data.title}</a></h3>}
  <p class="project-tagline">{data.tagline[lang]}</p>
  <p>{data.approach[lang]}</p>
  <p class="project-role"><strong>{labels.common.role}:</strong> {data.role[lang]}</p>
  <TagList tags={data.stack} label={labels.common.topics} />
  <div class="card-links">
    <a href={href}>{labels.common.viewProject}</a>
    {data.links[0] && <a href={data.links[0].url} target="_blank" rel="noreferrer">{labels.common.sourceCode}</a>}
  </div>
</article>
```

`src/components/ProjectsGrid.astro`：

```astro
import type { CollectionEntry } from 'astro:content';
import { ui } from '../i18n/ui';
import type { Lang } from '../i18n/utils';
import ProjectCard from './ProjectCard.astro';
interface Props { lang: Lang; projects: CollectionEntry<'projects'>[]; headingLevel?: 2 | 3 }
const { lang, projects, headingLevel = 3 } = Astro.props;
const labels = ui[lang].projects;
const filters = ['all', 'research', 'systems', 'creative', 'team'] as const;
---
<div class="project-filters" role="group" aria-label={labels.filter}>
  {filters.map((filter) => (
    <button type="button" data-filter={filter} aria-pressed={filter === 'all' ? 'true' : 'false'}>
      {labels.categories[filter]}
    </button>
  ))}
</div>
<div class="projects-grid">
  {projects.map((project) => <ProjectCard lang={lang} project={project} headingLevel={headingLevel} />)}
</div>
<script>
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const cards = [...document.querySelectorAll<HTMLElement>('.project-card')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const card of cards) card.hidden = filter !== 'all' && card.dataset.category !== filter;
    });
  }
</script>
```

- [ ] **Step 3: 建立 Hero 與 ResearchFocus**

`src/components/Hero.astro`：

```astro
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import portrait from '../assets/portrait.jpg';
import { ui } from '../i18n/ui';
import { useTranslatedPath, type Lang } from '../i18n/utils';
import SocialLinks from './SocialLinks.astro';
interface Props { lang: Lang; site: CollectionEntry<'site'> }
const { lang, site } = Astro.props;
const data = site.data;
---
<section class="hero">
  <div class="container hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">{data.role[lang]}</p>
      <h1>{data.name[lang]}</h1>
      <p class="hero-tagline">{data.tagline[lang]}</p>
      <ul class="hero-interests">
        {data.researchInterests.map((interest) => <li>{interest[lang]}</li>)}
      </ul>
      <p class="hero-bio">{data.bio[lang]}</p>
      <div class="hero-actions">
        <a class="button button-primary" href={useTranslatedPath('/publications/', lang)}>{ui[lang].nav.publications}</a>
        <a class="button button-secondary" href={useTranslatedPath('/projects/', lang)}>{ui[lang].nav.projects}</a>
      </div>
      <SocialLinks lang={lang} links={data.links} />
    </div>
    <div class="hero-portrait">
      <Image src={portrait} alt={lang === 'zh' ? '白東衢個人肖像' : 'Portrait of Tung-Chu Bai'} widths={[480, 720, 960]} sizes="(max-width: 767px) 80vw, 380px" />
    </div>
  </div>
</section>
```

`src/components/ResearchFocus.astro`：

```astro
import type { Lang } from '../i18n/utils';
interface Props { lang: Lang }
const { lang } = Astro.props;
const items = lang === 'zh' ? [
  { title: '多模態手語辨識', text: '結合影像、骨架與語言模型，研究智慧眼鏡上的即時手語互動。' },
  { title: '胸腔 X 光分析', text: '探索報告生成、特徵蒸餾與凍結基礎模型的高效微調。' },
  { title: '可靠模型適應', text: '關注標籤噪聲、可靠性估計與資源受限情境中的模型部署。' },
] : [
  { title: 'Multimodal sign language', text: 'Combining vision, skeletal features, and language models for real-time smart-glasses interaction.' },
  { title: 'Chest X-ray analysis', text: 'Exploring report generation, feature distillation, and efficient adaptation of frozen foundation models.' },
  { title: 'Reliable model adaptation', text: 'Studying label noise, reliability estimation, and deployment under resource constraints.' },
];
---
<div class="research-grid">
  {items.map((item, index) => (
    <article class="research-card">
      <span class="research-index">0{index + 1}</span>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
    </article>
  ))}
</div>
```

- [ ] **Step 4: 建立 Timeline**

`src/components/Timeline.astro`：

```astro
import type { CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/utils';
interface Props { lang: Lang; entries: CollectionEntry<'timeline'>[] }
const { lang, entries } = Astro.props;
---
<ol class="timeline">
  {entries.map((entry) => (
    <li>
      <time datetime={entry.data.date}>{entry.data.endDate ? `${entry.data.date} — ${entry.data.endDate}` : entry.data.date}</time>
      <h3>{entry.data.title[lang]}</h3>
      <p class="timeline-organization">{entry.data.organization[lang]}</p>
      <p>{entry.data.description[lang]}</p>
    </li>
  ))}
</ol>
```

- [ ] **Step 5: 建立雙語首頁**

`src/pages/[lang]/index.astro`：

```astro
---
import type { GetStaticPaths } from 'astro';
import BaseLayout from '../../layouts/BaseLayout.astro';
import Hero from '../../components/Hero.astro';
import ResearchFocus from '../../components/ResearchFocus.astro';
import PublicationCard from '../../components/PublicationCard.astro';
import ProjectsGrid from '../../components/ProjectsGrid.astro';
import Timeline from '../../components/Timeline.astro';
import SectionHeading from '../../components/SectionHeading.astro';
import SocialLinks from '../../components/SocialLinks.astro';
import { supportedLangs, useTranslatedPath, type Lang } from '../../i18n/utils';
import { ui } from '../../i18n/ui';
import { getFeaturedPublications, getProjects, getSite, getTimeline } from '../../lib/content';

export const getStaticPaths = (() => ({
  params: supportedLangs.map((lang) => ({ lang })),
})) satisfies GetStaticPaths;

const lang = Astro.params.lang as Lang;
const labels = ui[lang];
const site = await getSite();
const publications = await getFeaturedPublications();
const projects = await getProjects();
const timeline = await getTimeline();
const path = `/${lang}/`;
---
<BaseLayout lang={lang} title={`${site.data.name[lang]} | ${site.data.role[lang]}`} description={site.data.tagline[lang]} path={path}>
  <Hero lang={lang} site={site} />
  <section class="section container" aria-labelledby="research-title">
    <SectionHeading id="research-title" eyebrow={labels.common.research} title={labels.home.research} />
    <ResearchFocus lang={lang} />
  </section>
  <section class="section section-alt" aria-labelledby="publications-title">
    <div class="container">
      <SectionHeading id="publications-title" eyebrow={labels.common.selectedWork} title={labels.home.selectedPublications} />
      <div class="publications-list">
        {publications.map((publication) => <PublicationCard lang={lang} publication={publication} />)}
      </div>
      <p class="section-more"><a href={useTranslatedPath('/publications/', lang)}>{labels.nav.publications}</a></p>
    </div>
  </section>
  <section class="section container" aria-labelledby="projects-title">
    <SectionHeading id="projects-title" eyebrow={labels.common.work} title={labels.home.selectedProjects} />
    <ProjectsGrid lang={lang} projects={projects} />
  </section>
  <section class="section section-alt" aria-labelledby="timeline-title">
    <div class="container">
      <SectionHeading id="timeline-title" eyebrow={labels.common.path} title={labels.home.timeline} />
      <Timeline lang={lang} entries={timeline} />
    </div>
  </section>
  <section class="section container contact-section" aria-labelledby="contact-title">
    <SectionHeading id="contact-title" eyebrow={labels.common.connect} title={labels.home.contact} />
    <p>{lang === 'zh' ? '歡迎透過以下平台聯繫我。' : 'Feel free to connect through the following platforms.'}</p>
    <SocialLinks lang={lang} links={site.data.links} />
  </section>
</BaseLayout>
```

- [ ] **Step 6: 加入首頁樣式**

Append to `src/styles/global.css`：

```css
.hero { padding-block: clamp(3rem, 8vw, 7rem); }
.hero-grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(18rem, 0.75fr); align-items: center; gap: clamp(2rem, 6vw, 6rem); }
.hero-copy h1 { margin: 0.4rem 0 1rem; }
.hero-tagline { max-width: 42rem; font-family: var(--font-serif); font-size: clamp(1.25rem, 2.4vw, 1.8rem); }
.hero-interests { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0; list-style: none; }
.hero-interests li { padding: 0.25rem 0.65rem; border: 1px solid var(--line); border-radius: 999px; color: var(--teal); font-size: 0.82rem; }
.hero-bio { max-width: 44rem; color: var(--muted); }
.hero-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-block: 1.5rem; }
.button { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0.65rem 1rem; border: 1px solid var(--teal); border-radius: 999px; font-weight: 700; text-decoration: none; }
.button-primary { background: var(--teal); color: var(--surface); }
.button-primary:hover { background: var(--ink); border-color: var(--ink); color: var(--surface); }
.button-secondary { background: transparent; color: var(--teal); }
.hero-portrait img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border: 1px solid var(--line); border-radius: var(--radius); }
.research-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.research-card { padding: 1.5rem; border-top: 2px solid var(--teal); background: var(--surface); }
.research-index { color: var(--ochre-ink); font-family: var(--font-serif); font-size: 1.1rem; }
.research-card h3 { margin-block: 0.75rem 0.5rem; }
.research-card p { color: var(--muted); }
.section-alt { background: var(--surface); border-block: 1px solid var(--line); }
.publications-list { display: grid; gap: 1rem; }
.publication-card, .project-card { padding: clamp(1.25rem, 3vw, 2rem); border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
.publication-meta, .project-card-top { display: flex; justify-content: space-between; gap: 1rem; color: var(--muted); font-size: 0.82rem; }
.status-label { color: var(--teal); font-weight: 700; }
.publication-card :is(h2, h3), .project-card :is(h2, h3) { margin-block: 0.8rem 0.6rem; }
.publication-card :is(h2, h3) a, .project-card :is(h2, h3) a { color: var(--ink); text-decoration: none; }
.publication-card :is(h2, h3) a:hover, .project-card :is(h2, h3) a:hover { color: var(--teal); text-decoration: underline; }
.authors, .venue, .project-role { color: var(--muted); }
.card-links { display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 1rem; }
.card-links a { min-height: 44px; display: inline-flex; align-items: center; font-weight: 700; }
.section-more { margin-top: 1.5rem; }
.project-filters { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.5rem; }
.project-filters button { min-height: 44px; padding: 0.5rem 0.9rem; border: 1px solid var(--line); border-radius: 999px; background: transparent; color: var(--ink); cursor: pointer; }
.project-filters button[aria-pressed="true"] { border-color: var(--teal); background: var(--teal); color: var(--surface); }
.projects-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
.project-tagline { color: var(--teal); font-family: var(--font-serif); font-size: 1.1rem; }
.timeline { margin: 0; padding: 0 0 0 1.5rem; border-left: 2px solid var(--line); list-style: none; }
.timeline li { position: relative; padding: 0 0 2rem 0.5rem; }
.timeline li::before { content: ""; position: absolute; left: -1.85rem; top: 0.45rem; width: 0.7rem; height: 0.7rem; border: 2px solid var(--paper); border-radius: 50%; background: var(--teal); }
.timeline time { color: var(--ochre-ink); font-size: 0.84rem; }
.timeline h3 { margin-block: 0.35rem 0.25rem; }
.timeline p { margin-block: 0.25rem; }
.timeline-organization { color: var(--muted); }
.contact-section .social-links { font-size: 1.05rem; }
@media (max-width: 900px) {
  .hero-grid { grid-template-columns: 1fr; }
  .hero-portrait { max-width: 24rem; }
  .research-grid { grid-template-columns: 1fr; }
}
@media (max-width: 767px) {
  .hero { padding-top: 2.5rem; }
  .hero-portrait { max-width: 20rem; }
  .projects-grid { grid-template-columns: 1fr; }
  .publication-meta, .project-card-top { flex-direction: column; gap: 0.25rem; }
  .timeline { padding-left: 1rem; }
  .timeline li::before { left: -1.35rem; }
}
```

- [ ] **Step 7: 建置驗證**

Run:

```bash
npm run check
npm run build
```

Expected: `/zh/` and `/en/` home pages build; 5 publication cards and 6 project cards render on each homepage.

---

### Task 8: 著作與專案列表、詳細頁路由

**Files:**

- Create: `src/pages/[lang]/publications/index.astro`
- Create: `src/pages/[lang]/publications/[slug].astro`
- Create: `src/pages/[lang]/projects/index.astro`
- Create: `src/pages/[lang]/projects/[slug].astro`
- Modify: `src/styles/global.css`

**Interfaces:**

- Publication detail route params `{ lang: Lang; slug: string }`。
- Project detail route params `{ lang: Lang; slug: string }`。
- Detail pages provide canonical, alternate links, status label, authors, summary, tags, and verified external links.

- [ ] **Step 1: 建立 publications 列表頁**

`src/pages/[lang]/publications/index.astro`：

```astro
---
import type { GetStaticPaths } from 'astro';
import BaseLayout from '../../../layouts/BaseLayout.astro';
import PublicationCard from '../../../components/PublicationCard.astro';
import SectionHeading from '../../../components/SectionHeading.astro';
import { supportedLangs, type Lang } from '../../../i18n/utils';
import { ui } from '../../../i18n/ui';
import { getPublications } from '../../../lib/content';

export const getStaticPaths = (() => ({
  params: supportedLangs.map((lang) => ({ lang })),
})) satisfies GetStaticPaths;

const lang = Astro.params.lang as Lang;
const publications = await getPublications();
const labels = ui[lang];
---
<BaseLayout lang={lang} title={labels.publications.title} description={labels.publications.subtitle} path={`/${lang}/publications/`}>
  <section class="section container page-intro">
    <SectionHeading id="publications-title" level={1} eyebrow={labels.common.research} title={labels.publications.title} description={labels.publications.subtitle} />
    <div class="publications-list">
      {publications.map((publication) => <PublicationCard lang={lang} publication={publication} headingLevel={2} />)}
    </div>
  </section>
</BaseLayout>
```

- [ ] **Step 2: 建立 publication 詳細頁**

`src/pages/[lang]/publications/[slug].astro`：

```astro
---
import type { GetStaticPaths } from 'astro';
import type { CollectionEntry } from 'astro:content';
import BaseLayout from '../../../layouts/BaseLayout.astro';
import TagList from '../../../components/TagList.astro';
import { getCollection } from 'astro:content';
import { supportedLangs, useTranslatedPath, type Lang } from '../../../i18n/utils';
import { ui } from '../../../i18n/ui';
import { formatISODate } from '../../../lib/data';

export async function getStaticPaths() {
  const publications = await getCollection('publications');
  return supportedLangs.flatMap((lang) => publications.map((publication) => ({
    params: { lang, slug: publication.data.slug },
    props: { publication, lang },
  })));
}

const { publication, lang } = Astro.props as { publication: CollectionEntry<'publications'>; lang: Lang };
const data = publication.data;
const labels = ui[lang];
---
<BaseLayout lang={lang} title={data.title[lang]} description={data.summary[lang]} path={`/${lang}/publications/${data.slug}/`}>
  <article class="section container detail-page">
    <a class="back-link" href={useTranslatedPath('/publications/', lang)}>{labels.common.back}</a>
    <header class="detail-header">
      <p class="eyebrow">{data.year} · {labels.publications.status[data.status]}</p>
      <h1>{data.title[lang]}</h1>
      <p class="authors">{data.authors.map((author) => author.name).join(', ')}</p>
      <p>{data.venue[lang]} · <time datetime={data.date}>{formatISODate(data.date, lang)}</time></p>
    </header>
    <div class="detail-layout">
      <section>
        <h2>{lang === 'zh' ? '研究重點' : 'Research focus'}</h2>
        <p>{data.summary[lang]}</p>
        <TagList tags={data.tags} label={labels.common.topics} />
      </section>
      <aside>
        <h2>{lang === 'zh' ? '連結' : 'Links'}</h2>
        <ul>
          {data.links.map((link) => <li><a href={link.url} target="_blank" rel="noreferrer">{link.label[lang]}</a></li>)}
        </ul>
        <p class="source-note">
          {lang === 'zh' ? '資料來源' : 'Source'}: <a href={data.source.url} target="_blank" rel="noreferrer">{data.source.label[lang]}</a><br />
          {lang === 'zh' ? '最後更新' : 'Last updated'}: <time datetime={data.lastUpdated}>{formatISODate(data.lastUpdated, lang)}</time>
        </p>
      </aside>
    </div>
  </article>
</BaseLayout>
```

- [ ] **Step 3: 建立 projects 列表頁**

`src/pages/[lang]/projects/index.astro`：

```astro
---
import type { GetStaticPaths } from 'astro';
import BaseLayout from '../../../layouts/BaseLayout.astro';
import ProjectsGrid from '../../../components/ProjectsGrid.astro';
import SectionHeading from '../../../components/SectionHeading.astro';
import { supportedLangs, type Lang } from '../../../i18n/utils';
import { ui } from '../../../i18n/ui';
import { getProjects } from '../../../lib/content';

export const getStaticPaths = (() => ({
  params: supportedLangs.map((lang) => ({ lang })),
})) satisfies GetStaticPaths;

const lang = Astro.params.lang as Lang;
const projects = await getProjects();
const labels = ui[lang];
---
<BaseLayout lang={lang} title={labels.projects.title} description={labels.projects.subtitle} path={`/${lang}/projects/`}>
  <section class="section container page-intro">
    <SectionHeading id="projects-title" level={1} eyebrow={labels.common.work} title={labels.projects.title} description={labels.projects.subtitle} />
    <ProjectsGrid lang={lang} projects={projects} headingLevel={2} />
  </section>
</BaseLayout>
```

- [ ] **Step 4: 建立 project 詳細頁**

`src/pages/[lang]/projects/[slug].astro`：

```astro
---
import type { GetStaticPaths } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { getCollection } from 'astro:content';
import BaseLayout from '../../../layouts/BaseLayout.astro';
import TagList from '../../../components/TagList.astro';
import { supportedLangs, useTranslatedPath, type Lang } from '../../../i18n/utils';
import { ui } from '../../../i18n/ui';

export async function getStaticPaths() {
  const projects = await getCollection('projects');
  return supportedLangs.flatMap((lang) => projects.map((project) => ({
    params: { lang, slug: project.data.slug },
    props: { project, lang },
  })));
}

const { project, lang } = Astro.props as { project: CollectionEntry<'projects'>; lang: Lang };
const data = project.data;
const labels = ui[lang];
---
<BaseLayout lang={lang} title={`${data.title} | Tung-Chu Bai`} description={data.tagline[lang]} path={`/${lang}/projects/${data.slug}/`}>
  <article class="section container detail-page">
    <a class="back-link" href={useTranslatedPath('/projects/', lang)}>{labels.common.back}</a>
    <header class="detail-header">
      <p class="eyebrow">{labels.projects.categories[data.category]} · {labels.projects.status[data.status]}</p>
      <h1>{data.title}</h1>
      <p class="project-tagline">{data.tagline[lang]}</p>
      <TagList tags={data.stack} label={labels.common.topics} />
    </header>
    <div class="project-detail-grid">
      <section><h2>{lang === 'zh' ? '問題' : 'Problem'}</h2><p>{data.problem[lang]}</p></section>
      <section><h2>{lang === 'zh' ? '方法' : 'Approach'}</h2><p>{data.approach[lang]}</p></section>
      <section><h2>{lang === 'zh' ? '成果與狀態' : 'Outcome & status'}</h2><p>{data.outcome[lang]}</p></section>
      <section><h2>{labels.common.role}</h2><p>{data.role[lang]}</p></section>
    </div>
    <div class="detail-links">
      {data.links.map((link) => <a class="button button-primary" href={link.url} target="_blank" rel="noreferrer">{link.label[lang]}</a>)}
    </div>
  </article>
</BaseLayout>
```

- [ ] **Step 5: 加入詳細頁樣式並建置**

Append to `src/styles/global.css`：

```css
.page-intro { padding-top: clamp(3rem, 7vw, 6rem); }
.back-link { display: inline-flex; align-items: center; min-height: 44px; margin-bottom: 1.5rem; }
.detail-header { max-width: 56rem; padding-bottom: 2rem; border-bottom: 1px solid var(--line); }
.detail-header h1 { margin-block: 0.75rem 1rem; font-size: clamp(2rem, 5vw, 4rem); }
.detail-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(14rem, 20rem); gap: clamp(2rem, 6vw, 5rem); padding-top: 2rem; }
.detail-layout section, .detail-layout aside { min-width: 0; }
.detail-layout aside { padding: 1.25rem; border-left: 2px solid var(--teal); background: var(--surface); }
.detail-layout aside ul { padding-left: 1.2rem; }
.source-note { margin-top: 1.5rem; color: var(--muted); font-size: 0.85rem; }
.project-detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; padding-block: 2rem; }
.project-detail-grid section { padding: 1.5rem; border: 1px solid var(--line); background: var(--surface); }
.project-detail-grid h2 { font-size: 1.35rem; }
.detail-links { display: flex; flex-wrap: wrap; gap: 0.75rem; }
@media (max-width: 767px) {
  .detail-layout, .project-detail-grid { grid-template-columns: 1fr; }
  .detail-layout aside { border-left: 0; border-top: 2px solid var(--teal); }
}
```

Run:

```bash
npm run check
npm run build
```

Expected: 7 publication detail pages per language and 6 project detail pages per language build successfully.

---

### Task 9: 關於頁、404、robots 與 sitemap

**Files:**

- Create: `src/pages/[lang]/about.astro`
- Create: `src/pages/404.astro`
- Create: `src/pages/robots.txt`
- Create: `src/pages/sitemap.xml.ts`

**Interfaces:**

- About route params `{ lang: Lang }`。
- Sitemap contains root redirect target, both homepages, both publication indexes, all publication details, both project indexes, all project details, and both about pages.
- 404 page provides both language links.

- [ ] **Step 1: 建立關於頁**

`src/pages/[lang]/about.astro`：

```astro
---
import type { GetStaticPaths } from 'astro';
import BaseLayout from '../../../layouts/BaseLayout.astro';
import SocialLinks from '../../../components/SocialLinks.astro';
import Timeline from '../../../components/Timeline.astro';
import SectionHeading from '../../../components/SectionHeading.astro';
import { supportedLangs, type Lang } from '../../../i18n/utils';
import { ui } from '../../../i18n/ui';
import { getSite, getTimeline } from '../../../lib/content';

export const getStaticPaths = (() => ({
  params: supportedLangs.map((lang) => ({ lang })),
})) satisfies GetStaticPaths;

const lang = Astro.params.lang as Lang;
const site = await getSite();
const timeline = await getTimeline();
const labels = ui[lang];
---
<BaseLayout lang={lang} title={labels.about.title} description={site.data.tagline[lang]} path={`/${lang}/about/`}>
  <section class="section container page-intro">
    <SectionHeading id="about-title" level={1} eyebrow={labels.common.profile} title={labels.about.title} />
    <div class="about-grid">
      <div>
        <h2>{labels.about.biography}</h2>
        <p>{site.data.bio[lang]}</p>
        <h2>{labels.about.interests}</h2>
        <ul>{site.data.researchInterests.map((interest) => <li>{interest[lang]}</li>)}</ul>
      </div>
      <div>
        <h2>{labels.about.education}</h2>
        <Timeline lang={lang} entries={timeline.filter((entry) => entry.data.kind !== 'award')} />
      </div>
    </div>
    <section class="skills-section">
      <h2>{lang === 'zh' ? '技能分群' : 'Skills'}</h2>
      <div class="skills-grid">
        {site.data.skills.map((group) => (
          <article>
            <h3>{group.group[lang]}</h3>
            <ul>{group.items.map((item) => <li>{item}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
    <h2>{labels.about.contact}</h2>
    <SocialLinks lang={lang} links={site.data.links} />
  </section>
</BaseLayout>
```

- [ ] **Step 2: 建立 404 與 robots**

`src/pages/404.astro`：

```astro
---
import '../styles/global.css';
---
<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>找不到頁面 | Page not found</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  </head>
  <body class="container">
    <main class="section">
      <p class="eyebrow">404</p>
      <h1>找不到頁面 / Page not found</h1>
      <p>這個網址不存在，或內容已經移動。</p>
      <p>This URL does not exist, or the content has moved.</p>
      <p><a href="/zh/">繁體中文首頁</a> · <a href="/en/">English homepage</a></p>
    </main>
  </body>
</html>
```

`src/pages/robots.txt`：

```text
User-agent: *
Allow: /

Sitemap: https://nextbai.github.io/sitemap.xml
```

- [ ] **Step 3: 建立 sitemap endpoint**

`src/pages/sitemap.xml.ts`：

```ts
import { getCollection } from 'astro:content';
import { supportedLangs } from '../i18n/utils';

export async function GET() {
  const publications = await getCollection('publications');
  const projects = await getCollection('projects');
  const routes = supportedLangs.flatMap((lang) => [
    `/${lang}/`,
    `/${lang}/publications/`,
    `/${lang}/projects/`,
    `/${lang}/about/`,
    ...publications.map((entry) => `/${lang}/publications/${entry.data.slug}/`),
    ...projects.map((entry) => `/${lang}/projects/${entry.data.slug}/`),
  ]);
  const urls = routes.map((route) => `https://nextbai.github.io${route}`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
```

- [ ] **Step 4: 加入關於頁與 404 樣式**

Append to `src/styles/global.css`：

```css
.about-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(2rem, 6vw, 5rem); }
.about-grid ul, .skills-grid ul { padding-left: 1.2rem; }
.skills-section { margin-block: 3rem; padding-top: 2rem; border-top: 1px solid var(--line); }
.skills-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
.skills-grid article { padding: 1.25rem; border: 1px solid var(--line); background: var(--surface); }
.skills-grid h3 { margin-top: 0; }
@media (max-width: 767px) {
  .about-grid, .skills-grid { grid-template-columns: 1fr; }
}
```

- [ ] **Step 5: 建置驗證**

Run:

```bash
npm run check
npm run build
```

Expected: about pages, 404, robots.txt, and sitemap.xml build; sitemap contains 34 URLs.

---

### Task 10: 圖片最佳化與 OG 素材

**Files:**

- Copy: `C:/Users/XiaoBai/Desktop/人設維運/共同素材 (來自使用者)/AI沙龍照.jpg` → `src/assets/portrait.jpg`
- Create: `scripts/prepare-images.mjs`
- Create: `scripts/images.test.mjs`
- Create: `public/images/portrait-960.webp`
- Create: `public/images/og-portrait.png`

**Interfaces:**

- Produces: portrait WebP with width 960px.
- Produces: OG PNG with width 1200px and height 630px.
- Produces: `npm run prepare:images`.

- [ ] **Step 1: 撰寫圖片失敗測試**

`scripts/images.test.mjs`：

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import sharp from 'sharp';

test('optimized portrait exists with expected width', async () => {
  const path = new URL('../public/images/portrait-960.webp', import.meta.url);
  assert.ok(existsSync(path), 'run npm run prepare:images first');
  const metadata = await sharp(path).metadata();
  assert.equal(metadata.format, 'webp');
  assert.equal(metadata.width, 960);
});

test('Open Graph image exists at 1200 by 630', async () => {
  const path = new URL('../public/images/og-portrait.png', import.meta.url);
  assert.ok(existsSync(path), 'run npm run prepare:images first');
  const metadata = await sharp(path).metadata();
  assert.equal(metadata.format, 'png');
  assert.equal(metadata.width, 1200);
  assert.equal(metadata.height, 630);
});
```

- [ ] **Step 2: 執行測試確認失敗**

Run:

```bash
npm test
```

Expected: FAIL because optimized images do not exist.

- [ ] **Step 3: 複製使用者照片並建立圖片腳本**

Run:

```bash
cp "C:/Users/XiaoBai/Desktop/人設維運/共同素材 (來自使用者)/AI沙龍照.jpg" "src/assets/portrait.jpg"
```

`scripts/prepare-images.mjs`：

```js
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

await mkdir('public/images', { recursive: true });
await sharp('src/assets/portrait.jpg')
  .resize(960, 1200, { fit: 'cover', position: 'attention' })
  .webp({ quality: 82 })
  .toFile('public/images/portrait-960.webp');

await sharp('src/assets/portrait.jpg')
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .png({ quality: 88 })
  .toFile('public/images/og-portrait.png');
```

- [ ] **Step 4: 產生圖片並執行測試**

Run:

```bash
npm run prepare:images
npm test
```

Expected: image tests PASS.

---

### Task 11: Build 輸出的內容、隱私與內部連結檢查

**Files:**

- Create: `scripts/build.test.mjs`
- Create: `scripts/contrast.test.mjs`
- Modify: `package.json`

**Interfaces:**

- Produces: build verifier for language attributes, canonical URLs, H1 count, image alt attributes, internal asset existence, privacy exclusions, root redirect, sitemap coverage, and WCAG AA contrast for core color pairs.
- `npm run build` must run before `npm test` in CI; local command is `npm run build && npm test`.

- [ ] **Step 1: 撰寫 build 失敗測試**

`scripts/build.test.mjs`：

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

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

test('root redirects to Traditional Chinese', () => {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  assert.match(html, /url=\/zh\//);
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

test('sitemap contains all 34 localized routes', () => {
  const xml = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  assert.equal((xml.match(/<loc>/g) || []).length, 34);
  assert.match(xml, /https:\/\/nextbai.github.io\/zh\/publications\/cvpr-2027-selective-action-anticipation\//);
  assert.match(xml, /https:\/\/nextbai.github.io\/en\/projects\/signar\//);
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
```

`scripts/contrast.test.mjs`：

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  const token = (name) => css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
  const pairs = [
    ['ink', 'paper'],
    ['muted', 'paper'],
    ['teal', 'paper'],
    ['surface', 'teal'],
    ['ochre-ink', 'paper'],
  ];
  for (const [foreground, background] of pairs) {
    assert.ok(contrast(token(foreground), token(background)) >= 4.5, `${foreground}/${background}`);
  }
});
```

- [ ] **Step 2: 執行測試確認目前缺口**

Run:

```bash
npm run build
npm test
```

Expected: tests expose any missing assets, privacy leaks, duplicate H1s, or broken internal paths. Fix the implementation until all pass; do not weaken assertions to hide defects.

- [ ] **Step 3: 更新 package.json test script**

Keep `"test": "node --test scripts/*.test.mjs"`. Add `"verify": "npm run check && npm run build && npm test"`.

- [ ] **Step 4: 執行完整驗證**

Run:

```bash
npm run verify
```

Expected: check, build, and all tests PASS.

---

### Task 12: GitHub Pages Actions 部署設定

**Files:**

- Create: `.github/workflows/deploy.yml`

**Interfaces:**

- Produces: workflow triggered on push to `main` and manual dispatch.
- Produces: GitHub Pages deployment using `withastro/action@v6` and `actions/deploy-pages@v5`.
- Does not create a repository, push, enable Pages, or publish during this task.

- [ ] **Step 1: 建立部署 workflow**

`.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v7
      - name: Install, verify, build, and upload site
        uses: withastro/action@v6
        with:
          node-version: 24
          build-cmd: npm run check && npm run build && npm test

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v5
```

- [ ] **Step 2: 在本機驗證 workflow 與建置**

Run:

```bash
npm run verify
```

Expected: local verification passes. Do not push or enable Pages until the user authorizes external publication.

---

### Task 13: ego-browser 桌面、手機、鍵盤與雙語 QA

**Files:**

- Create: `qa/desktop-zh.png`
- Create: `qa/mobile-en.png`
- No production code changes unless QA finds a defect.

**Interfaces:**

- Consumes: `npm run dev -- --host 127.0.0.1` on port 4321.
- Produces: QA evidence for `/zh/`、`/en/`、publication detail、project filtering、mobile navigation、focus order, and privacy.

- [ ] **Step 1: 啟動本機預覽並載入 ego-browser 指南**

Run:

```bash
mkdir -p qa
ego-browser skill
```

Expected: the guide ends with `[ego-browser:skill] end of guide`; follow the installed version's TaskSpace instructions.

Start Astro in background:

```bash
npm run dev -- --host 127.0.0.1
```

Expected: Astro reports `http://127.0.0.1:4321/`.

- [ ] **Step 2: 使用 ego-browser 檢查桌面頁面**

Create a TaskSpace and open `http://127.0.0.1:4321/zh/`. Verify:

- root redirects to `/zh/`;
- one H1;
- header navigation and language switch are keyboard reachable;
- 5 selected publications and 6 project cards are present;
- no private email or dossier text appears;
- external links use `https://`;
- no horizontal overflow at 1440px.

Save screenshot to `C:/Users/XiaoBai/Desktop/人設維運/學術維運/NextBai.github.io/qa/desktop-zh.png`.

Run this structural check and require every condition to pass:

```js
const qa = await page.evaluate(() => ({
  path: location.pathname,
  h1: document.querySelectorAll('h1').length,
  publications: document.querySelectorAll('.publication-card').length,
  projects: document.querySelectorAll('.project-card').length,
  overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  privateEmail: /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(document.body.innerText),
  dossier: document.body.innerText.includes('其他有利審查資料'),
  insecureLinks: [...document.querySelectorAll('a[href]')].some((a) => a.getAttribute('href')?.startsWith('http://')),
}));
console.log(JSON.stringify(qa, null, 2));
```

- [ ] **Step 3: 檢查英文頁面與詳細路由**

Open `/en/`, one publication detail page, one project detail page, and `/en/about/`. Verify translated navigation, status labels, canonical URL, alternate link, and that the CVPR item still says `Submission`.

- [ ] **Step 4: 使用 CDP 模擬 390px 手機寬度**

Run:

```js
await page.cdp('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 844,
  deviceScaleFactor: 1,
  mobile: true,
});
```

Verify:

- no horizontal overflow;
- menu button toggles navigation, updates `aria-expanded`, and Escape closes it while returning focus to the button;
- all touch targets are at least 44px;
- project cards stack in one column;
- language switcher remains usable.

Save screenshot to `C:/Users/XiaoBai/Desktop/人設維運/學術維運/NextBai.github.io/qa/mobile-en.png`.

- [ ] **Step 5: 檢查規格要求的四種寬度**

```js
for (const width of [320, 768, 1280, 1440]) {
  await page.cdp('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  console.log(JSON.stringify({ width, overflow }));
  if (overflow) throw new Error(`Horizontal overflow at ${width}px`);
}
```

Expected: `overflow` is false at 320px、768px、1280px、1440px.

- [ ] **Step 6: 檢查鍵盤與 reduced motion**

Use `page.keyboard.press('Tab')` repeatedly from the top of the document. Verify visible focus, logical order, skip link first, and no keyboard trap.

Test project filtering without a pointer:

```js
await page.goto('http://127.0.0.1:4321/zh/projects/');
await page.focus('css=button[data-filter="research"]');
await page.keyboard.press('Enter');
const visibleResearchCards = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.project-card')].filter((card) => !card.hidden).length);
if (visibleResearchCards !== 1) throw new Error('Research filter did not show exactly one project');
```

Emulate reduced motion and confirm no animated transitions remain:

```js
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
const animated = await page.evaluate(() => [...document.querySelectorAll('*')].some((element) => {
  const style = getComputedStyle(element);
  return style.transitionDuration !== '0s' || style.animationDuration !== '0s';
}));
if (animated) throw new Error('Reduced-motion CSS is not applied');
```

- [ ] **Step 7: 收集瀏覽器錯誤**

Before reload, run:

```js
await page.cdp('Page.addScriptToEvaluateOnNewDocument', {
  source: `window.__qaErrors=[];window.addEventListener('error',e=>window.__qaErrors.push(e.message));window.addEventListener('unhandledrejection',e=>window.__qaErrors.push(String(e.reason)));`,
});
await page.reload();
const errors = await page.evaluate(() => window.__qaErrors);
```

Expected: `errors` is empty.

- [ ] **Step 8: 結束瀏覽器任務並回報**

Finish the ego-browser TaskSpace in a separate final script after all checks pass. Report exact URLs, viewport sizes, screenshots, and any unresolved issue. Do not claim completion if a check fails.

---

## Spec Coverage

- 目標、受眾與範圍：Tasks 1、4、7、8、9。
- Astro、Content Collections、本地資料、雙語路由：Tasks 1、2、3、4、5。
- 首頁、研究、精選著作、專案、時間軸、關於與聯絡：Tasks 6、7、8、9。
- 學術編輯風、色彩、字型、響應式、無障礙：Tasks 1、6、7、8、9、13。
- 隱私、投稿狀態、團隊歸屬、未驗證資訊限制：Tasks 3、4、11、13。
- 驗證來源、最後更新、排序與英文回退：Tasks 3、4、5、8。
- 圖片與 OG：Tasks 1、10。
- SEO、robots、sitemap、Person JSON-LD：Tasks 1、5、6、9。
- 測試與建置：Tasks 2、3、4、5、10、11。
- GitHub Pages：Task 12。
- ego-browser 驗證：Task 13。

## Execution Notes

- The spec and plan are approved; implementation can begin after the user chooses an execution mode.
- `NextBai/NextBai.github.io` returned GitHub API 404 on 2026-11-29, so the repository name was available at planning time.
- Repository creation, push, Pages activation, and publication require separate explicit user authorization.
- If Astro's current stable CLI or schema API differs from the documented examples, update the affected task implementation while preserving the interfaces and acceptance criteria in this plan.
