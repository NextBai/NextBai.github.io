import { mkdir, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import sharp from 'sharp';

await mkdir('public/images', { recursive: true });
await mkdir('public/images/writing', { recursive: true });

// 1. Hero portrait (required by scripts/images.test.mjs: webp 960x1200)
await sharp('src/assets/portrait.jpg')
  .resize(960, 1200, { fit: 'cover', position: 'attention' })
  .webp({ quality: 84 })
  .toFile('public/images/portrait-960.webp');

// 2. Branded Editorial Open Graph card (required by scripts/images.test.mjs: png 1200x630)
const portraitCard = await sharp('src/assets/portrait.jpg')
  .resize(374, 466, { fit: 'cover', position: 'attention' })
  .png()
  .toBuffer();

const ogBackdropSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F7F5F0"/>
  <rect x="24" y="24" width="1152" height="582" rx="4" fill="none" stroke="#DDD6CA" stroke-width="1.5"/>
  <path d="M24 92H696M696 24V606" stroke="#E8E2D7" stroke-width="1"/>

  <!-- Seal accent & eyebrow -->
  <rect x="64" y="54" width="12" height="12" rx="1.5" fill="#7D292C"/>
  <text x="88" y="65" fill="#7D292C" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" letter-spacing="2.2">RESEARCH &amp; ENGINEERING PORTFOLIO</text>

  <!-- Name & affiliation -->
  <text x="64" y="176" fill="#2C2A27" font-family="Georgia, 'Times New Roman', serif" font-size="62" font-weight="700">Lawrence Bai</text>
  <text x="64" y="220" fill="#66615A" font-family="Georgia, 'Times New Roman', serif" font-size="24">CS Master's Student · NTOU Taiwan (Tung-Chu Bai)</text>

  <!-- Hairline divider -->
  <rect x="64" y="252" width="580" height="1.5" fill="#D8D2C7"/>

  <!-- Positioning statement -->
  <text x="64" y="302" fill="#2C2A27" font-family="'Segoe UI', Arial, sans-serif" font-size="25" font-weight="600">Evaluation-first computer vision &amp;</text>
  <text x="64" y="338" fill="#2C2A27" font-family="'Segoe UI', Arial, sans-serif" font-size="25" font-weight="600">multimodal systems that survive a rerun.</text>

  <!-- Index metric pills -->
  <g font-family="Consolas, 'Courier New', monospace" font-size="15" font-weight="700">
    <rect x="64" y="392" width="136" height="44" rx="3" fill="#FFFFFF" stroke="#D8D2C7" stroke-width="1.2"/>
    <rect x="64" y="392" width="4" height="44" rx="1" fill="#7D292C"/>
    <text x="82" y="420" fill="#2C2A27">6 Systems</text>

    <rect x="214" y="392" width="126" height="44" rx="3" fill="#FFFFFF" stroke="#D8D2C7" stroke-width="1.2"/>
    <rect x="214" y="392" width="4" height="44" rx="1" fill="#7A5434"/>
    <text x="232" y="420" fill="#2C2A27">7 Papers</text>

    <rect x="354" y="392" width="134" height="44" rx="3" fill="#FFFFFF" stroke="#D8D2C7" stroke-width="1.2"/>
    <rect x="354" y="392" width="4" height="44" rx="1" fill="#3D5E4C"/>
    <text x="372" y="420" fill="#2C2A27">14 Essays</text>

    <rect x="502" y="392" width="142" height="44" rx="3" fill="#FFFFFF" stroke="#D8D2C7" stroke-width="1.2"/>
    <rect x="502" y="392" width="4" height="44" rx="1" fill="#2C2A27"/>
    <text x="520" y="420" fill="#2C2A27">5 Live Demos</text>
  </g>

  <!-- Footer line -->
  <text x="64" y="514" fill="#66615A" font-family="'Segoe UI', Arial, sans-serif" font-size="17">Marine Debris · PCB Inspection · Chest X-Ray · Sign Language</text>
  <text x="64" y="566" fill="#7D292C" font-family="Consolas, 'Courier New', monospace" font-size="18" font-weight="700">nextbai.github.io</text>

  <!-- Right portrait archival mat -->
  <rect x="734" y="54" width="406" height="522" rx="4" fill="#FFFFFF" stroke="#D8D2C7" stroke-width="1.5"/>
  <rect x="749" y="69" width="376" height="468" fill="none" stroke="#ECE6DC" stroke-width="1"/>
  <text x="937" y="560" text-anchor="middle" fill="#66615A" font-family="Consolas, 'Courier New', monospace" font-size="12.5" letter-spacing="1.4">TAIWAN · COMPUTER VISION</text>
</svg>
`);

await sharp(ogBackdropSvg)
  .composite([{ input: portraitCard, left: 750, top: 70 }])
  .png({ quality: 90 })
  .toFile('public/images/og-portrait.png');

// 3. Writing editorial covers -> normalized 1200x675 (16:9) WebP
const writingSrcDir = 'src/assets/writing';
const entries = await readdir(writingSrcDir, { withFileTypes: true });
const customInsets = {
  'erasure-index-model-unlearning': { x: 0.056, y: 0.062 },
};

for (const entry of entries) {
  if (!entry.isFile()) continue;
  const ext = extname(entry.name).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) continue;
  const slug = entry.name.slice(0, -ext.length);
  const srcPath = join(writingSrcDir, entry.name);
  const meta = await sharp(srcPath).metadata();
  const ratios = customInsets[slug] ?? { x: 0.02, y: 0.02 };
  const insetX = Math.round((meta.width || 1200) * ratios.x);
  const insetY = Math.round((meta.height || 675) * ratios.y);
  const pipeline = meta.width && meta.height && meta.width > 400
    ? sharp(srcPath).extract({
        left: insetX,
        top: insetY,
        width: meta.width - insetX * 2,
        height: meta.height - insetY * 2,
      })
    : sharp(srcPath);
  await pipeline
    .resize(1200, 675, { fit: 'cover', position: 'centre' })
    .webp({ quality: 84 })
    .toFile(join('public/images/writing', `${slug}.webp`));
}
