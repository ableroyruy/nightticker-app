const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'assets');
const svgPath = path.join(assetsDir, 'icon.svg');
const svgContent = fs.readFileSync(svgPath, 'utf8');

// Icon configurations
const icons = [
  { name: 'icon.png', size: 1024 },
  { name: 'favicon.png', size: 196 },
  { name: 'splash-icon.png', size: 512 },
];

// Android adaptive icon - foreground (with padding for safe area)
const foregroundSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="chart" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#22c55e"/>
      <stop offset="100%" style="stop-color:#4ade80"/>
    </linearGradient>
  </defs>
  <g transform="translate(80, 120)">
    <!-- Chart line -->
    <path d="M0 220 L80 180 L160 200 L240 80 L320 120 L352 40"
          stroke="url(#chart)" stroke-width="32" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <!-- Moon -->
    <circle cx="280" cy="60" r="50" fill="#fbbf24"/>
    <circle cx="310" cy="45" r="45" fill="#0f172a"/>
  </g>
</svg>`;

// Monochrome icon (white on transparent)
const monochromeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <g transform="translate(80, 120)">
    <!-- Chart line -->
    <path d="M0 220 L80 180 L160 200 L240 80 L320 120 L352 40"
          stroke="white" stroke-width="32" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <!-- Moon -->
    <circle cx="280" cy="60" r="50" fill="white"/>
    <circle cx="310" cy="45" r="45" fill="transparent"/>
  </g>
</svg>`;

async function convert() {
  console.log('Converting icons...');

  // Convert main icons
  for (const icon of icons) {
    await sharp(Buffer.from(svgContent))
      .resize(icon.size, icon.size)
      .png()
      .toFile(path.join(assetsDir, icon.name));
    console.log(`Created ${icon.name} (${icon.size}x${icon.size})`);
  }

  // Android adaptive foreground (needs to be 1024x1024 with transparent bg)
  await sharp(Buffer.from(foregroundSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'android-icon-foreground.png'));
  console.log('Created android-icon-foreground.png (1024x1024)');

  // Android adaptive background (solid color)
  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: { r: 10, g: 22, b: 40, alpha: 1 } // #0A1628
    }
  })
    .png()
    .toFile(path.join(assetsDir, 'android-icon-background.png'));
  console.log('Created android-icon-background.png (1024x1024)');

  // Monochrome icon
  await sharp(Buffer.from(monochromeSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'android-icon-monochrome.png'));
  console.log('Created android-icon-monochrome.png (1024x1024)');

  console.log('Done!');
}

convert().catch(console.error);
