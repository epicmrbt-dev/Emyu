import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

// Standard SVG with rounded corners for web favicons
const faviconSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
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

// Full solid square SVG (No border radius) for iOS Apple Touch Icon & Android Maskable Icon
const appIconSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#ffffff"/>
  <g fill="none" stroke="#000000" stroke-linecap="round" stroke-linejoin="round">
    <!-- Left Joy-Con -->
    <path d="M 226,72 L 144,72 C 92,72 64,100 64,152 L 64,360 C 64,412 92,440 144,440 L 226,440 Z" stroke-width="32" fill="#ffffff" />
    <circle cx="146" cy="160" r="28" stroke-width="28" />
    <circle cx="146" cy="336" r="18" fill="#000000" stroke="none" />

    <!-- Right Joy-Con -->
    <path d="M 286,72 L 368,72 C 420,72 448,100 448,152 L 448,360 C 448,412 420,440 368,440 L 286,440 Z" stroke-width="32" fill="#ffffff" />
    <circle cx="366" cy="336" r="28" stroke-width="28" />
    <circle cx="366" cy="184" r="18" fill="#000000" stroke="none" />
  </g>
</svg>`;

const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Write SVGs
fs.writeFileSync(path.join(publicDir, 'favicon.svg'), faviconSvgContent);
fs.writeFileSync(path.join(publicDir, 'app-icon.svg'), appIconSvgContent);

const faviconBuffer = Buffer.from(faviconSvgContent);
const appIconBuffer = Buffer.from(appIconSvgContent);

async function generateIcons() {
  // favicon.png (64x64)
  await sharp(faviconBuffer)
    .resize(64, 64)
    .toFile(path.join(publicDir, 'favicon.png'));

  // favicon-32x32.png
  await sharp(faviconBuffer)
    .resize(32, 32)
    .toFile(path.join(publicDir, 'favicon-32x32.png'));

  // favicon-16x16.png
  await sharp(faviconBuffer)
    .resize(16, 16)
    .toFile(path.join(publicDir, 'favicon-16x16.png'));

  // favicon.ico
  await sharp(faviconBuffer)
    .resize(32, 32)
    .toFile(path.join(publicDir, 'favicon.ico'));

  // apple-touch-icon.png (180x180 solid background for iOS)
  await sharp(appIconBuffer)
    .resize(180, 180)
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));

  // apple-touch-icon-152.png
  await sharp(appIconBuffer)
    .resize(152, 152)
    .toFile(path.join(publicDir, 'apple-touch-icon-152.png'));

  // icon-192.png (192x192)
  await sharp(appIconBuffer)
    .resize(192, 192)
    .toFile(path.join(publicDir, 'icon-192.png'));

  // icon-512.png (512x512)
  await sharp(appIconBuffer)
    .resize(512, 512)
    .toFile(path.join(publicDir, 'icon-512.png'));

  // maskable-192.png (192x192)
  await sharp(appIconBuffer)
    .resize(192, 192)
    .toFile(path.join(publicDir, 'maskable-192.png'));

  // maskable-512.png (512x512)
  await sharp(appIconBuffer)
    .resize(512, 512)
    .toFile(path.join(publicDir, 'maskable-512.png'));

  console.log('All icons generated successfully with solid background in /public!');
}

generateIcons().catch((err) => {
  console.error('Error generating icons:', err);
  process.exit(1);
});

