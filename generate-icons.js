import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

// Switch Joy-Con logo SVG matching the user's uploaded image
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="112" fill="#ffffff"/>
  <g fill="none" stroke="#000000" stroke-linecap="round" stroke-linejoin="round">
    <!-- Left Joy-Con -->
    <path d="M 226,64 L 136,64 C 76,64 48,92 48,152 L 48,360 C 48,420 76,448 136,448 L 226,448 Z" stroke-width="36" fill="#ffffff" />
    <circle cx="138" cy="160" r="32" stroke-width="32" />
    <circle cx="138" cy="336" r="20" fill="#000000" stroke="none" />

    <!-- Right Joy-Con -->
    <path d="M 286,64 L 376,64 C 436,64 464,92 464,152 L 464,360 C 464,420 436,448 376,448 L 286,448 Z" stroke-width="36" fill="#ffffff" />
    <circle cx="374" cy="336" r="32" stroke-width="32" />
    <circle cx="374" cy="184" r="20" fill="#000000" stroke="none" />
  </g>
</svg>`;

const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Write SVG
fs.writeFileSync(path.join(publicDir, 'favicon.svg'), svgContent);

const buffer = Buffer.from(svgContent);

async function generateIcons() {
  // favicon.png (64x64)
  await sharp(buffer)
    .resize(64, 64)
    .toFile(path.join(publicDir, 'favicon.png'));

  // apple-touch-icon.png (180x180)
  await sharp(buffer)
    .resize(180, 180)
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));

  // icon-192.png (192x192)
  await sharp(buffer)
    .resize(192, 192)
    .toFile(path.join(publicDir, 'icon-192.png'));

  // icon-512.png (512x512)
  await sharp(buffer)
    .resize(512, 512)
    .toFile(path.join(publicDir, 'icon-512.png'));

  console.log('Icons generated successfully in /public!');
}

generateIcons().catch((err) => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
