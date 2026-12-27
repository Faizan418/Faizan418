import { buildSvgDocument, escapeXml, getEmbeddedFontCss, squareLevelColor } from '../utils.js';

export async function renderFooterCard(config, theme) {
  const width = 880;
  const height = 164;
  const term = config.terminal || {
    user: 'faizan',
    host: 'github',
    commands: [],
    status: 'READY'
  };
  const prompt = `${term.user}@${term.host}:~$`;
  const textSample = `${prompt} ${term.commands.join(' ')} ${term.status}`;
  const fontCss = await getEmbeddedFontCss(textSample);

  const css = `
    @keyframes lineReveal {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .term-line {
      opacity: 0;
      animation: lineReveal 0.45s ease-out forwards;
    }
    .cursor-blink {
      animation: blink 1.1s steps(1, end) infinite;
    }
  `;

  const lines = (term.commands || []).slice(0, 3).map((cmd, idx) => {
    const y = 66 + idx * 24;
    const delay = (idx * 0.25).toFixed(2);
    return `
      <g class="term-line" style="animation-delay:${delay}s">
        <text x="28" y="${y}" font-size="12" font-weight="700" fill="${theme.accent}">${escapeXml(prompt)}</text>
        <text x="158" y="${y}" font-size="12" font-weight="400" fill="${theme.textPrimary}">${escapeXml(cmd)}</text>
      </g>
    `;
  });

  const footerSquares = [1, 2, 3, 4, 3, 2].map((lvl, idx) => (
    `<rect x="${752 + idx * 14}" y="128" width="10" height="10" rx="2" fill="${squareLevelColor(theme, lvl)}" />`
  ));

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <path d="M1 17 Q1 1 17 1 H${width - 17} Q${width - 1} 1 ${width - 1} 17 V36 H1 Z" fill="${theme.terminalBar}" />
    <rect x="20" y="13" width="10" height="10" rx="2.5" fill="${theme.dotRed}" />
    <rect x="36" y="13" width="10" height="10" rx="2.5" fill="${theme.dotAmber}" />
    <rect x="52" y="13" width="10" height="10" rx="2.5" fill="${theme.dotGreen}" />
    <text x="440" y="23" text-anchor="middle" font-size="11" font-weight="400" fill="${theme.textMuted}">zsh — ${escapeXml(term.user)}@${escapeXml(term.host)}</text>

    ${lines.join('\n    ')}

    <g class="term-line" style="animation-delay:0.85s">
      <text x="28" y="138" font-size="12" font-weight="700" fill="${theme.accent}">${escapeXml(prompt)}</text>
      <rect class="cursor-blink" x="158" y="126" width="9" height="14" rx="2" fill="${theme.sq4}" />
      <text x="180" y="138" font-size="11.5" font-weight="700" fill="${theme.badgeText}">${escapeXml(term.status)}</text>
      ${footerSquares.join('\n      ')}
    </g>
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} Animated Terminal Footer`,
    fontCss,
    css,
    body
  });
}
