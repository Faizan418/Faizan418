import { buildSvgDocument, escapeXml, getEmbeddedFontCss, getSimpleIcon, squareLevelColor } from '../utils.js';

export async function renderStackCard(config, theme) {
  const width = 880;
  const height = 290;
  const items = config.techStack || [];
  const textSample = items.map((i) => `${i.name} ${i.category}`).join(' ') + ' TECH STACK // MERN & CORE';
  const fontCss = await getEmbeddedFontCss(textSample);

  const css = `
    @keyframes sqPop {
      0% { opacity: 0; transform: scale(0.35); }
      100% { opacity: 1; transform: scale(1); }
    }
    .sq-anim {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: sqPop 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  `;

  const tiles = items.slice(0, 10).map((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 32 + col * 416;
    const y = 66 + row * 41;
    const icon = getSimpleIcon(item.slug);

    const meterSquares = [];
    for (let s = 0; s < 5; s += 1) {
      const active = s < (item.level || 4);
      const level = active ? Math.min(4, s + 1) : 0;
      const fill = squareLevelColor(theme, level);
      const delay = (idx * 0.05 + s * 0.04).toFixed(2);
      meterSquares.push(
        `<rect class="${active ? 'sq-anim' : ''}" x="${x + 312 + s * 16}" y="${y + 10}" width="12" height="12" rx="2.5" fill="${fill}" style="${active ? `animation-delay:${delay}s` : ''}" />`
      );
    }

    return `
      <g>
        <rect x="${x}" y="${y}" width="400" height="33" rx="8" fill="${theme.surfaceBg}" stroke="${theme.border}" stroke-width="1" />
        <g transform="translate(${x + 11}, ${y + 7}) scale(0.78)">
          <path d="${icon.path}" fill="${theme.accent}" />
        </g>
        <text x="${x + 40}" y="${y + 21}" font-size="12.5" font-weight="700" fill="${theme.textPrimary}">${escapeXml(item.name)}</text>
        <text x="${x + 214}" y="${y + 20}" font-size="10.5" font-weight="400" fill="${theme.textMuted}">${escapeXml(item.category)}</text>
        ${meterSquares.join('\n        ')}
      </g>
    `;
  });

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <text x="32" y="38" font-size="13" font-weight="700" fill="${theme.textPrimary}">TECH STACK // MERN &amp; CORE</text>
    <text x="848" y="38" text-anchor="end" font-size="11" font-weight="400" fill="${theme.textMuted}">proficiency squares</text>
    <line x1="32" y1="52" x2="848" y2="52" stroke="${theme.border}" stroke-width="1" />
    ${tiles.join('\n    ')}
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} Technology Stack`,
    fontCss,
    css,
    body
  });
}
