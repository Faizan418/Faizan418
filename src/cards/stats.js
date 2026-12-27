import { buildSvgDocument, escapeXml, formatNumber, getEmbeddedFontCss, squareLevelColor } from '../utils.js';

export async function renderStatsCard(config, theme, ghData) {
  const width = 880;
  const height = 248;
  const s = ghData.stats;
  const metrics = [
    { label: 'Total Commits', value: formatNumber(s.totalCommits), level: 4 },
    { label: 'Pull Requests', value: formatNumber(s.pullRequests), level: 3 },
    { label: 'Issues Opened', value: formatNumber(s.issues), level: 2 },
    { label: 'Repositories', value: formatNumber(s.repositories), level: 4 },
    { label: 'Stars Earned', value: formatNumber(s.starsEarned), level: 3 },
    { label: 'Followers', value: formatNumber(s.followers), level: 2 }
  ];

  const textSample =
    metrics.map((m) => `${m.label} ${m.value}`).join(' ') +
    ` GITHUB STATISTICS ${ghData.sourceLabel} @${config.username}`;
  const fontCss = await getEmbeddedFontCss(textSample);

  const css = `
    @keyframes sqPop {
      0% { opacity: 0; transform: scale(0.4); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .sq-anim {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: sqPop 0.4s ease-out forwards;
    }
    .fade-in {
      opacity: 0;
      animation: fadeUp 0.45s ease-out forwards;
    }
  `;

  const cards = metrics.map((m, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = 32 + col * 276;
    const y = 70 + row * 80;
    const delay = (idx * 0.08).toFixed(2);

    const miniGrid = [0, 1, 2, 3].map((q) => {
      const gx = x + 216 + (q % 2) * 14;
      const gy = y + 16 + Math.floor(q / 2) * 14;
      const qLevel = q <= m.level - 1 ? 4 - (q % 2) : 0;
      const fill = squareLevelColor(theme, qLevel);
      const sqDelay = (idx * 0.08 + q * 0.05).toFixed(2);
      return `<rect class="sq-anim" x="${gx}" y="${gy}" width="11" height="11" rx="2.5" fill="${fill}" style="animation-delay:${sqDelay}s" />`;
    });

    return `
      <g class="fade-in" style="animation-delay:${delay}s">
        <rect x="${x}" y="${y}" width="260" height="66" rx="10" fill="${theme.surfaceBg}" stroke="${theme.border}" stroke-width="1" />
        <text x="${x + 16}" y="${y + 24}" font-size="11.5" font-weight="400" fill="${theme.textSecondary}">${escapeXml(m.label)}</text>
        <text x="${x + 16}" y="${y + 51}" font-size="22" font-weight="700" fill="${theme.textPrimary}">${escapeXml(m.value)}</text>
        ${miniGrid.join('\n        ')}
      </g>
    `;
  });

  const badgeWidth = ghData.isSampleData ? 112 : 138;
  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <text x="32" y="38" font-size="13" font-weight="700" fill="${theme.textPrimary}">GITHUB STATISTICS // @${escapeXml(config.username)}</text>
    <rect x="${width - 32 - badgeWidth}" y="22" width="${badgeWidth}" height="22" rx="6" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}" stroke-width="1" />
    <text x="${width - 32 - badgeWidth / 2}" y="37" text-anchor="middle" font-size="10.5" font-weight="700" fill="${theme.badgeText}">${escapeXml(ghData.sourceLabel)}</text>
    <line x1="32" y1="54" x2="848" y2="54" stroke="${theme.border}" stroke-width="1" />
    ${cards.join('\n    ')}
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} GitHub Statistics`,
    fontCss,
    css,
    body
  });
}
