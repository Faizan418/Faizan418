import { buildSvgDocument, escapeXml, getEmbeddedFontCss, squareLevelColor } from '../utils.js';

const PIXEL_FONT = {
  F: [
    '11111',
    '10000',
    '10000',
    '11110',
    '10000',
    '10000',
    '10000'
  ],
  A: [
    '01110',
    '10001',
    '10001',
    '11111',
    '10001',
    '10001',
    '10001'
  ],
  I: [
    '11111',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
    '11111'
  ],
  Z: [
    '11111',
    '00001',
    '00010',
    '00100',
    '01000',
    '10000',
    '11111'
  ],
  N: [
    '10001',
    '11001',
    '10101',
    '10011',
    '10001',
    '10001',
    '10001'
  ]
};

export async function renderHeaderCard(config, theme, portraitGrid) {
  const width = 880;
  const height = 260;
  const textSample = `${config.displayName} ${config.role} ${config.location} @${config.username} MERN STACK DEVELOPER`;
  const fontCss = await getEmbeddedFontCss(textSample);

  // 40x40 contribution-square mosaic of the complete original photograph (person + background)
  const cellStep = 4.3;
  const cellSize = 3.5;
  const portraitOriginX = 28;
  const portraitOriginY = 44;
  const center = (portraitGrid.gridSize - 1) / 2;
  const portraitRects = portraitGrid.cells.map(({ x, y, shade }) => {
    const px = (portraitOriginX + x * cellStep).toFixed(1);
    const py = (portraitOriginY + y * cellStep).toFixed(1);
    const fill = theme.portraitShades[shade];
    const dist = Math.hypot(x - center, y - center);
    const delay = (dist * 0.032).toFixed(2);
    return `<rect class="sq-anim" x="${px}" y="${py}" width="${cellSize}" height="${cellSize}" rx="0.9" fill="${fill}" style="animation-delay:${delay}s" />`;
  });

  // Background contribution square matrix (subtle decorative grid on right)
  const bgSquares = [];
  const cols = 16;
  const rows = 10;
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const seed = (c * 7 + r * 11) % 13;
      const level = seed > 10 ? 3 : seed > 8 ? 2 : seed > 5 ? 1 : 0;
      const fill = squareLevelColor(theme, level);
      const opacity = level === 0 ? 0.35 : 0.45;
      const x = 574 + c * 17;
      const y = 34 + r * 17;
      const delay = ((c + r) * 0.04).toFixed(2);
      bgSquares.push(
        `<rect class="sq-bg" x="${x}" y="${y}" width="13" height="13" rx="3" fill="${fill}" fill-opacity="${opacity}" style="animation-delay:${delay}s" />`
      );
    }
  }

  // Pixel-art FAIZAN text rendered with contribution squares
  const letters = config.displayName.toUpperCase().split('');
  const sqSize = 10;
  const sqGap = 3;
  const letterGap = 14;
  const startX = 216;
  const startY = 46;
  const pixelRects = [];

  letters.forEach((ch, li) => {
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT.A;
    const offsetX = startX + li * (5 * (sqSize + sqGap) + letterGap);
    glyph.forEach((rowStr, rIdx) => {
      for (let cIdx = 0; cIdx < rowStr.length; cIdx += 1) {
        const active = rowStr[cIdx] === '1';
        const x = offsetX + cIdx * (sqSize + sqGap);
        const y = startY + rIdx * (sqSize + sqGap);
        if (active) {
          const isEdge = rIdx === 0 || rIdx === 6;
          const fill = isEdge ? theme.sq4 : theme.sq3;
          const delay = (li * 0.09 + cIdx * 0.03 + rIdx * 0.025).toFixed(2);
          pixelRects.push(
            `<rect class="sq-anim" x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="2.5" fill="${fill}" style="animation-delay:${delay}s" />`
          );
        } else {
          pixelRects.push(
            `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="2.5" fill="${theme.sq0}" fill-opacity="0.32" />`
          );
        }
      }
    });
  });

  const css = `
    @keyframes sqPop {
      0% { opacity: 0; transform: scale(0.45); }
      70% { opacity: 1; transform: scale(1.08); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes bgPulse {
      0%, 100% { opacity: 0.35; }
      50% { opacity: 0.85; }
    }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .sq-anim {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: sqPop 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .sq-bg {
      animation: bgPulse 4.8s ease-in-out infinite;
    }
    .fade-in {
      opacity: 0;
      animation: fadeSlide 0.55s ease-out forwards;
    }
  `;

  const defs = `
    <linearGradient id="hdrAccent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.sq4}" />
      <stop offset="100%" stop-color="${theme.sq2}" />
    </linearGradient>
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <rect x="1" y="1" width="${width - 2}" height="4" rx="2" fill="url(#hdrAccent)" />
    ${bgSquares.join('\n    ')}
    <g aria-label="40x40 contribution square portrait">
      ${portraitRects.join('\n      ')}
    </g>

    ${pixelRects.join('\n    ')}

    <g class="fade-in" style="animation-delay:0.45s">
      <rect x="216" y="156" width="234" height="28" rx="7" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}" stroke-width="1" />
      <rect x="226" y="165" width="10" height="10" rx="2" fill="${theme.sq4}" />
      <text x="244" y="175" font-size="13" font-weight="700" fill="${theme.badgeText}">${escapeXml(config.role)}</text>

      <rect x="462" y="156" width="180" height="28" rx="7" fill="${theme.surfaceBg}" stroke="${theme.border}" stroke-width="1" />
      <text x="476" y="175" font-size="12" font-weight="400" fill="${theme.textSecondary}">${escapeXml(config.location)}</text>

      <text x="216" y="212" font-size="13" font-weight="400" fill="${theme.textMuted}">@${escapeXml(config.username)}  //  contribution-driven engineering</text>
    </g>
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} - ${config.role}`,
    fontCss,
    css,
    defs,
    body
  });
}
