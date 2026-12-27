import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const ROOT_DIR = process.cwd();
const FONT_REGULAR_PATH = path.join(
  ROOT_DIR,
  'node_modules',
  '@fontsource',
  'jetbrains-mono',
  'files',
  'jetbrains-mono-latin-400-normal.woff2'
);
const FONT_BOLD_PATH = path.join(
  ROOT_DIR,
  'node_modules',
  '@fontsource',
  'jetbrains-mono',
  'files',
  'jetbrains-mono-latin-700-normal.woff2'
);

const LINKEDIN_FALLBACK = {
  title: 'LinkedIn',
  hex: '0A66C2',
  path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'
};

let regularFontBufferPromise = null;
let boldFontBufferPromise = null;
const fontCssCache = new Map();

export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}

export async function getEmbeddedFontCss(textSample) {
  const uniqueChars = [...new Set(
    `${textSample} ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?@#%^&*()-_=+[]{}|/<>~'"$`
  )]
    .sort()
    .join('');

  if (fontCssCache.has(uniqueChars)) {
    return fontCssCache.get(uniqueChars);
  }

  if (!regularFontBufferPromise) {
    regularFontBufferPromise = fs.readFile(FONT_REGULAR_PATH);
  }
  if (!boldFontBufferPromise) {
    boldFontBufferPromise = fs.readFile(FONT_BOLD_PATH);
  }

  const [regularBuf, boldBuf] = await Promise.all([
    regularFontBufferPromise,
    boldFontBufferPromise
  ]);

  const [subRegular, subBold] = await Promise.all([
    subsetFont(regularBuf, uniqueChars, { targetFormat: 'woff2' }),
    subsetFont(boldBuf, uniqueChars, { targetFormat: 'woff2' })
  ]);

  const css = `
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 400;
      src: url("data:font/woff2;base64,${subRegular.toString('base64')}") format("woff2");
    }
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 700;
      src: url("data:font/woff2;base64,${subBold.toString('base64')}") format("woff2");
    }
  `.trim();

  fontCssCache.set(uniqueChars, css);
  return css;
}

export async function extractPortraitGrid(avatarRelPath, gridSize = 40) {
  const absPath = path.resolve(ROOT_DIR, avatarRelPath);

  // Fit the complete original photograph proportionally inside 40x40 without cropping or background removal
  const { data } = await sharp(absPath)
    .ensureAlpha()
    .resize(gridSize, gridSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: 'lanczos3'
    })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cells = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const idx = (y * gridSize + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      // Outside proportional image bounds (letterbox padding)
      if (a < 128) {
        continue;
      }

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const norm = Math.min(1, Math.max(0, (luma - 12) / 238));
      const shade = Math.min(6, Math.max(0, Math.floor(Math.pow(norm, 0.95) * 7)));
      cells.push({ x, y, shade });
    }
  }

  return { gridSize, cells };
}

export function getSimpleIcon(slug) {
  if (slug === 'linkedin') {
    return LINKEDIN_FALLBACK;
  }
  const normalized = `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
  const icon = simpleIcons[normalized];
  if (!icon) {
    return {
      title: slug,
      hex: 'FF2436',
      path: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'
    };
  }
  return icon;
}

export function buildSvgDocument({ width, height, title, fontCss, css, defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <style>
    ${fontCss}
    svg {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      shape-rendering: geometricPrecision;
    }
    ${css}
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
      .sq-anim, .fade-in, .bar-anim, .term-line {
        opacity: 1 !important;
        transform: none !important;
      }
      .cursor-blink {
        opacity: 1 !important;
      }
    }
  </style>
  ${defs ? `<defs>${defs}</defs>` : ''}
  ${body}
</svg>
`;
}

export function squareLevelColor(theme, level) {
  switch (level) {
    case 4:
    case 'FOURTH_QUARTILE':
      return theme.sq4;
    case 3:
    case 'THIRD_QUARTILE':
      return theme.sq3;
    case 2:
    case 'SECOND_QUARTILE':
      return theme.sq2;
    case 1:
    case 'FIRST_QUARTILE':
      return theme.sq1;
    default:
      return theme.sq0;
  }
}
