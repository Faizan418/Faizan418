import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const CARDS_DIR = path.join(ROOT_DIR, 'profile', 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const EXPECTED_CARDS = [
  'header',
  'about',
  'stack',
  'stats',
  'languages',
  'streak',
  'projects',
  'socials',
  'footer'
];

function validateSvgContent(fileName, svg) {
  const errors = [];
  if (!svg || svg.trim().length < 100) {
    errors.push('File is empty or too short');
  }
  if (!svg.startsWith('<svg ')) {
    errors.push('Does not start with <svg');
  }
  if (!svg.trimEnd().endsWith('</svg>')) {
    errors.push('Does not end with </svg>');
  }
  if (!/viewBox="\d+\s+\d+\s+\d+\s+\d+"/.test(svg)) {
    errors.push('Missing valid viewBox');
  }
  if (!svg.includes('prefers-reduced-motion: reduce')) {
    errors.push('Missing prefers-reduced-motion media query');
  }
  if (!svg.includes('@font-face')) {
    errors.push('Missing embedded @font-face');
  }
  if (fileName.startsWith('header-') && svg.includes('<image')) {
    errors.push('Header must not embed raw <image> element');
  }
  // Check for unescaped ampersands outside XML entities
  const textWithoutStyle = svg.replace(/<style>[\s\S]*?<\/style>/g, '');
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/.test(textWithoutStyle)) {
    errors.push('Contains unescaped & character');
  }

  for (const tag of ['svg', 'style', 'g']) {
    const openCount = (svg.match(new RegExp(`<${tag}(?:\\s|>)`, 'g')) || []).length;
    const closeCount = (svg.match(new RegExp(`</${tag}>`, 'g')) || []).length;
    if (openCount !== closeCount) {
      errors.push(`Mismatched <${tag}> tags (${openCount} open vs ${closeCount} close)`);
    }
  }

  return errors.map((e) => `${fileName}: ${e}`);
}

async function main() {
  const allErrors = [];

  for (const card of EXPECTED_CARDS) {
    for (const theme of ['dark', 'light']) {
      const fileName = `${card}-${theme}.svg`;
      const filePath = path.join(CARDS_DIR, fileName);
      try {
        const content = await fs.readFile(filePath, 'utf8');
        allErrors.push(...validateSvgContent(fileName, content));
      } catch (err) {
        allErrors.push(`${fileName}: Cannot read (${err.message})`);
      }
    }
  }

  const readme = await fs.readFile(README_PATH, 'utf8');
  const referenced = [...readme.matchAll(/\.\/profile\/cards\/([a-z0-9-]+\.svg)(#gh-(?:dark|light)-mode-only)?/gi)];
  const seenRefs = new Set();
  for (const [, fileName, fragment] of referenced) {
    seenRefs.add(fileName);
    if (fileName.endsWith('-dark.svg') && fragment !== '#gh-dark-mode-only') {
      allErrors.push(`README.md dark SVG missing #gh-dark-mode-only fragment: ${fileName}`);
    }
    if (fileName.endsWith('-light.svg') && fragment !== '#gh-light-mode-only') {
      allErrors.push(`README.md light SVG missing #gh-light-mode-only fragment: ${fileName}`);
    }
    try {
      await fs.access(path.join(CARDS_DIR, fileName));
    } catch {
      allErrors.push(`README.md references missing SVG: ${fileName}`);
    }
  }
  for (const card of EXPECTED_CARDS) {
    for (const theme of ['dark', 'light']) {
      const expected = `${card}-${theme}.svg`;
      if (!seenRefs.has(expected)) {
        allErrors.push(`README.md does not reference ${expected}`);
      }
    }
  }

  if (allErrors.length > 0) {
    console.error('[validate] Validation failed:');
    for (const err of allErrors) {
      console.error(`  - ${err}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(`[validate] All ${EXPECTED_CARDS.length * 2} SVGs and README.md references passed validation.`);
}

main().catch((err) => {
  console.error('[validate] Error:', err);
  process.exitCode = 1;
});
