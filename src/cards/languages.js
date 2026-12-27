import { buildSvgDocument, escapeXml, getEmbeddedFontCss, squareLevelColor } from '../utils.js';

export async function renderLanguagesCard(config, theme, ghData) {
  const width = 880;
  const height = 262;
  const langs = (ghData.languages || []).slice(0, 6);
  const textSample =
    langs.map((l) => `${l.name} ${l.percentage}%`).join(' ') +
    ` LANGUAGE CONTRIBUTION GRID ${ghData.sourceLabel}`;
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
      animation: sqPop 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  `;

  const totalCols = 24;
  const rows = langs.map((lang, rIdx) => {
    const y = 72 + rIdx * 30;
    const filled = Math.max(1, Math.round((lang.percentage / 100) * totalCols));
    const squares = [];

    for (let c = 0; c < totalCols; c += 1) {
      const x = 230 + c * 22;
      const isFilled = c < filled;
      const level = !isFilled ? 0 : c >= filled - 3 ? 4 : c >= filled / 2 ? 3 : 2;
      const fill = squareLevelColor(theme, level);
      const delay = (rIdx * 0.06 + c * 0.018).toFixed(2);
      squares.push(
        `<rect class="${isFilled ? 'sq-anim' : ''}" x="${x}" y="${y}" width="17" height="17" rx="3.5" fill="${fill}" style="${isFilled ? `animation-delay:${delay}s` : ''}" />`
      );
    }

    return `
      <g>
        <text x="32" y="${y + 13}" font-size="12.5" font-weight="700" fill="${theme.textPrimary}">${escapeXml(lang.name)}</text>
        <text x="206" y="${y + 13}" text-anchor="end" font-size="12" font-weight="400" fill="${theme.textSecondary}">${lang.percentage.toFixed(1)}%</text>
        ${squares.join('\n        ')}
      </g>
    `;
  });

  const badgeWidth = ghData.isSampleData ? 112 : 138;
  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <text x="32" y="38" font-size="13" font-weight="700" fill="${theme.textPrimary}">LANGUAGE CONTRIBUTION GRID</text>
    <rect x="${width - 32 - badgeWidth}" y="22" width="${badgeWidth}" height="22" rx="6" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}" stroke-width="1" />
    <text x="${width - 32 - badgeWidth / 2}" y="37" text-anchor="middle" font-size="10.5" font-weight="700" fill="${theme.badgeText}">${escapeXml(ghData.sourceLabel)}</text>
    <line x1="32" y1="54" x2="848" y2="54" stroke="${theme.border}" stroke-width="1" />
    ${rows.join('\n    ')}
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} Language Contribution Grid`,
    fontCss,
    css,
    body
  });
}
