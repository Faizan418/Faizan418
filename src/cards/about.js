import { buildSvgDocument, escapeXml, getEmbeddedFontCss } from '../utils.js';

export async function renderAboutCard(config, theme) {
  const width = 880;
  const height = 290;
  const commits = config.aboutCommits || [];
  const textSample = commits.map((c) => `${c.hash} ${c.branch} ${c.date} ${c.message} ${c.detail}`).join(' ') + ' ABOUT // GIT LOG --GRAPH';
  const fontCss = await getEmbeddedFontCss(textSample);

  const css = `
    @keyframes sqPop {
      0% { opacity: 0; transform: scale(0.4); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes lineReveal {
      from { opacity: 0; transform: translateX(-8px); }
      to { opacity: 1; transform: translateX(0); }
    }
    .sq-anim {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: sqPop 0.4s ease-out forwards;
    }
    .fade-in {
      opacity: 0;
      animation: lineReveal 0.45s ease-out forwards;
    }
  `;

  const rows = commits.slice(0, 4).map((commit, idx) => {
    const y = 74 + idx * 52;
    const delay = (0.12 * idx).toFixed(2);
    const nodeColor = idx === 0 ? theme.sq4 : idx === 1 ? theme.sq3 : idx === 2 ? theme.sq2 : theme.sq1;
    const branchWidth = Math.max(96, commit.branch.length * 7.6 + 18);

    return `
      <g class="fade-in" style="animation-delay:${delay}s">
        <rect class="sq-anim" x="34" y="${y + 2}" width="14" height="14" rx="3" fill="${nodeColor}" style="animation-delay:${delay}s" />
        <text x="62" y="${y + 13}" font-size="12" font-weight="700" fill="${theme.accent}">${escapeXml(commit.hash)}</text>
        <rect x="124" y="${y - 2}" width="${branchWidth}" height="20" rx="5" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}" stroke-width="1" />
        <text x="133" y="${y + 12}" font-size="11" font-weight="700" fill="${theme.badgeText}">${escapeXml(commit.branch)}</text>
        <text x="${134 + branchWidth}" y="${y + 13}" font-size="13" font-weight="700" fill="${theme.textPrimary}">${escapeXml(commit.message)}</text>
        <text x="62" y="${y + 32}" font-size="11.5" font-weight="400" fill="${theme.textSecondary}">${escapeXml(commit.detail)}</text>
        <text x="844" y="${y + 13}" text-anchor="end" font-size="11" font-weight="400" fill="${theme.textMuted}">${escapeXml(commit.date)}</text>
      </g>
    `;
  });

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <text x="32" y="38" font-size="13" font-weight="700" fill="${theme.textPrimary}">ABOUT // GIT LOG --GRAPH</text>
    <text x="848" y="38" text-anchor="end" font-size="11.5" font-weight="400" fill="${theme.textMuted}">branch: main</text>
    <line x1="32" y1="52" x2="848" y2="52" stroke="${theme.border}" stroke-width="1" />
    <line x1="41" y1="78" x2="41" y2="246" stroke="${theme.borderAccent}" stroke-width="2" stroke-dasharray="4 4" />
    ${rows.join('\n    ')}
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} About Git History`,
    fontCss,
    css,
    body
  });
}
