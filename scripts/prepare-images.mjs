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
