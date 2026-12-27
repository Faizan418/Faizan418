import { buildSvgDocument, escapeXml, getEmbeddedFontCss, getSimpleIcon, squareLevelColor } from '../utils.js';

export async function renderSocialsCard(config, theme) {
  const width = 880;
  const height = 148;
  const socials = (config.socials || []).slice(0, 5);
  const textSample =
    socials.map((s) => `${s.label} ${s.handle}`).join(' ') + ' CONNECT // CHANNELS';
  const fontCss = await getEmbeddedFontCss(textSample);

  const css = `
    @keyframes sqPop {
      0% { opacity: 0; transform: scale(0.4); }
      100% { opacity: 1; transform: scale(1); }
    }
    .sq-anim {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: sqPop 0.38s ease-out forwards;
    }
  `;

  const tileWidth = 154;
  const gap = 11.5;
  const tiles = socials.map((s, idx) => {
    const x = 32 + idx * (tileWidth + gap);
    const y = 66;
    const icon = getSimpleIcon(s.icon);
    const delay = (idx * 0.08).toFixed(2);
    const shortHandle = s.handle.length > 18 ? `${s.handle.slice(0, 17)}..` : s.handle;

    return `
      <g>
        <rect x="${x}" y="${y}" width="${tileWidth}" height="62" rx="10" fill="${theme.surfaceBg}" stroke="${theme.border}" stroke-width="1" />
        <rect class="sq-anim" x="${x + 12}" y="${y + 12}" width="8" height="8" rx="2" fill="${squareLevelColor(theme, 4)}" style="animation-delay:${delay}s" />
        <g transform="translate(${x + 28}, ${y + 10}) scale(0.68)">
          <path d="${icon.path}" fill="${theme.textPrimary}" />
        </g>
        <text x="${x + 52}" y="${y + 23}" font-size="12" font-weight="700" fill="${theme.textPrimary}">${escapeXml(s.label)}</text>
        <text x="${x + 12}" y="${y + 46}" font-size="10.5" font-weight="400" fill="${theme.textSecondary}">${escapeXml(shortHandle)}</text>
      </g>
    `;
  });

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <text x="32" y="38" font-size="13" font-weight="700" fill="${theme.textPrimary}">CONNECT // CHANNELS</text>
    <text x="848" y="38" text-anchor="end" font-size="11" font-weight="400" fill="${theme.textMuted}">click links below</text>
    <line x1="32" y1="52" x2="848" y2="52" stroke="${theme.border}" stroke-width="1" />
    ${tiles.join('\n    ')}
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} Social Links`,
    fontCss,
    css,
    body
  });
}
