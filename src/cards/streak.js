import { buildSvgDocument, escapeXml, formatNumber, getEmbeddedFontCss, squareLevelColor } from '../utils.js';

export async function renderStreakCard(config, theme, ghData) {
  const width = 880;
  const height = 282;
  const st = ghData.streak;
  const textSample = `CONTRIBUTION STREAK ${ghData.sourceLabel} Total Contributions ${st.totalContributions} Current Streak ${st.currentStreak} days ${st.currentRange} Longest Streak ${st.longestStreak} days ${st.longestRange} Less More`;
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
      animation: sqPop 0.32s ease-out forwards;
    }
  `;

  const weeks = (st.weeks || []).slice(-26);
  const gridSquares = [];
  const startX = 32;
  const startY = 158;
  const cell = 13;
  const step = 31;

  weeks.forEach((week, wIdx) => {
    const days = week.contributionDays || [];
    days.forEach((day, dIdx) => {
      const fill = squareLevelColor(theme, day.contributionLevel);
      const x = startX + wIdx * step;
      const y = startY + dIdx * 15;
      const delay = ((wIdx * 0.025) + (dIdx * 0.015)).toFixed(2);
      const isActive = day.contributionLevel !== 'NONE';
      gridSquares.push(
        `<rect class="${isActive ? 'sq-anim' : ''}" x="${x}" y="${y}" width="24" height="11" rx="2.5" fill="${fill}" style="${isActive ? `animation-delay:${delay}s` : ''}" />`
      );
    });
  });

  const badgeWidth = ghData.isSampleData ? 112 : 138;
  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <text x="32" y="38" font-size="13" font-weight="700" fill="${theme.textPrimary}">GITHUB CONTRIBUTION STREAK</text>
    <rect x="${width - 32 - badgeWidth}" y="22" width="${badgeWidth}" height="22" rx="6" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}" stroke-width="1" />
    <text x="${width - 32 - badgeWidth / 2}" y="37" text-anchor="middle" font-size="10.5" font-weight="700" fill="${theme.badgeText}">${escapeXml(ghData.sourceLabel)}</text>
    <line x1="32" y1="54" x2="848" y2="54" stroke="${theme.border}" stroke-width="1" />

    <rect x="32" y="68" width="256" height="74" rx="10" fill="${theme.surfaceBg}" stroke="${theme.border}" stroke-width="1" />
    <text x="160" y="90" text-anchor="middle" font-size="11" font-weight="400" fill="${theme.textSecondary}">Total Contributions</text>
    <text x="160" y="117" text-anchor="middle" font-size="22" font-weight="700" fill="${theme.textPrimary}">${escapeXml(formatNumber(st.totalContributions))}</text>
    <text x="160" y="133" text-anchor="middle" font-size="10" font-weight="400" fill="${theme.textMuted}">last 12 months</text>

    <rect x="312" y="68" width="256" height="74" rx="10" fill="${theme.surfaceBg}" stroke="${theme.accent}" stroke-width="1.5" />
    <text x="440" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="${theme.accent}">Current Streak</text>
    <text x="440" y="117" text-anchor="middle" font-size="22" font-weight="700" fill="${theme.textPrimary}">${escapeXml(String(st.currentStreak))} days</text>
    <text x="440" y="133" text-anchor="middle" font-size="10" font-weight="400" fill="${theme.textMuted}">${escapeXml(st.currentRange)}</text>

    <rect x="592" y="68" width="256" height="74" rx="10" fill="${theme.surfaceBg}" stroke="${theme.border}" stroke-width="1" />
    <text x="720" y="90" text-anchor="middle" font-size="11" font-weight="400" fill="${theme.textSecondary}">Longest Streak</text>
    <text x="720" y="117" text-anchor="middle" font-size="22" font-weight="700" fill="${theme.textPrimary}">${escapeXml(String(st.longestStreak))} days</text>
    <text x="720" y="133" text-anchor="middle" font-size="10" font-weight="400" fill="${theme.textMuted}">${escapeXml(st.longestRange)}</text>

    ${gridSquares.join('\n    ')}
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} Contribution Streak`,
    fontCss,
    css,
    body
  });
}
