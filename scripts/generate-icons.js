const sharp = require('sharp');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');

// Colors matching the web design
const BACKGROUND_COLOR = { r: 26, g: 26, b: 46 }; // #1a1a2e
const GRADIENT_END = { r: 22, g: 33, b: 62 }; // #16213e
const ACCENT_GREEN = '#22c55e';
const TEXT_WHITE = '#ffffff';

// Generate main icon SVG
function generateIconSvg(size, padding = 0) {
  const actualSize = size - padding * 2;
  const fontSize = Math.floor(actualSize * 0.55);
  const dotSize = Math.floor(actualSize * 0.11);
  const borderRadius = Math.floor(size * 0.22);

  return `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1a1a2e"/>
      <stop offset="100%" style="stop-color:#16213e"/>
    </linearGradient>
  </defs>
  <rect x="${padding}" y="${padding}" width="${actualSize}" height="${actualSize}" rx="${borderRadius}" fill="url(#bg)"/>
  <text x="${size/2}" y="${size/2 + fontSize * 0.35}"
        font-family="system-ui, -apple-system, sans-serif"
        font-size="${fontSize}"
        font-weight="800"
        fill="${TEXT_WHITE}"
        text-anchor="middle"
        letter-spacing="-${fontSize * 0.04}">N</text>
  <circle cx="${size/2 + fontSize * 0.35}" cy="${size/2 - fontSize * 0.25}" r="${dotSize}" fill="${ACCENT_GREEN}"/>
</svg>`;
}

// Generate Android foreground (with transparent background)
function generateAndroidForegroundSvg(size) {
  const fontSize = Math.floor(size * 0.35);
  const dotSize = Math.floor(size * 0.07);

  return `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <text x="${size/2}" y="${size/2 + fontSize * 0.35}"
        font-family="system-ui, -apple-system, sans-serif"
        font-size="${fontSize}"
        font-weight="800"
        fill="${TEXT_WHITE}"
        text-anchor="middle"
        letter-spacing="-${fontSize * 0.04}">N</text>
  <circle cx="${size/2 + fontSize * 0.35}" cy="${size/2 - fontSize * 0.25}" r="${dotSize}" fill="${ACCENT_GREEN}"/>
</svg>`;
}

// Generate monochrome icon for Android
function generateMonochromeSvg(size) {
  const fontSize = Math.floor(size * 0.35);
  const dotSize = Math.floor(size * 0.07);

  return `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <text x="${size/2}" y="${size/2 + fontSize * 0.35}"
        font-family="system-ui, -apple-system, sans-serif"
        font-size="${fontSize}"
        font-weight="800"
        fill="#000000"
        text-anchor="middle"
        letter-spacing="-${fontSize * 0.04}">N</text>
  <circle cx="${size/2 + fontSize * 0.35}" cy="${size/2 - fontSize * 0.25}" r="${dotSize}" fill="#000000"/>
</svg>`;
}

async function generateIcons() {
  console.log('Generating app icons...');

  // Main icon (1024x1024)
  const mainIconSvg = generateIconSvg(1024);
  await sharp(Buffer.from(mainIconSvg))
    .png()
    .toFile(path.join(ASSETS_DIR, 'icon.png'));
  console.log('Created icon.png (1024x1024)');

  // Favicon (48x48)
  const faviconSvg = generateIconSvg(48);
  await sharp(Buffer.from(faviconSvg))
    .png()
    .toFile(path.join(ASSETS_DIR, 'favicon.png'));
  console.log('Created favicon.png (48x48)');

  // Splash icon (288x288)
  const splashSvg = generateIconSvg(288);
  await sharp(Buffer.from(splashSvg))
    .png()
    .toFile(path.join(ASSETS_DIR, 'splash-icon.png'));
  console.log('Created splash-icon.png (288x288)');

  // Android foreground (1024x1024, with safe zone consideration)
  const androidForegroundSvg = generateAndroidForegroundSvg(1024);
  await sharp(Buffer.from(androidForegroundSvg))
    .png()
    .toFile(path.join(ASSETS_DIR, 'android-icon-foreground.png'));
  console.log('Created android-icon-foreground.png (1024x1024)');

  // Android background (solid color)
  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 3,
      background: BACKGROUND_COLOR
    }
  })
    .png()
    .toFile(path.join(ASSETS_DIR, 'android-icon-background.png'));
  console.log('Created android-icon-background.png (1024x1024)');

  // Android monochrome
  const monochromeSvg = generateMonochromeSvg(1024);
  await sharp(Buffer.from(monochromeSvg))
    .png()
    .toFile(path.join(ASSETS_DIR, 'android-icon-monochrome.png'));
  console.log('Created android-icon-monochrome.png (1024x1024)');

  // Update icon.svg as well
  const iconSvgContent = generateIconSvg(1024);
  require('fs').writeFileSync(path.join(ASSETS_DIR, 'icon.svg'), iconSvgContent.trim());
  console.log('Updated icon.svg');

  console.log('\nAll icons generated successfully!');
}

generateIcons().catch(console.error);
