import { buildSvgDocument, escapeXml, getEmbeddedFontCss, squareLevelColor } from '../utils.js';

function wrapLines(text, maxChars = 46) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      lines.push(current.trim());
      current = w;
    } else {
      current = `${current} ${w}`;
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines.slice(0, 2);
}

export async function renderProjectsCard(config, theme, ghData) {
  const width = 880;
  const height = 312;
  const projects = (config.featuredProjects || []).slice(0, 4);
  const textSample =
    projects.map((p) => `${p.name} ${p.tag} ${p.description} ${p.stack.join(' ')}`).join(' ') +
    ' FEATURED PROJECTS // 04';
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
      animation: sqPop 0.4s ease-out forwards;
    }
  `;

  const cards = projects.map((proj, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 32 + col * 416;
    const y = 70 + row * 114;
    const lines = wrapLines(proj.description, 48);
    const liveRepo = ghData.repoMap?.[proj.repo?.toLowerCase()];
    const tagText = liveRepo && liveRepo.stars > 0 ? `${proj.tag} | * ${liveRepo.stars}` : proj.tag;

    const sqDots = [0, 1, 2, 3].map((q) => {
      const fill = squareLevelColor(theme, q === 3 ? 4 : q + 1);
      const delay = (idx * 0.1 + q * 0.05).toFixed(2);
      return `<rect class="sq-anim" x="${x + 16 + q * 13}" y="${y + 15}" width="9" height="9" rx="2" fill="${fill}" style="animation-delay:${delay}s" />`;
    });

    const stackPills = (proj.stack || []).slice(0, 4).map((tech, tIdx) => {
      const px = x + 16 + tIdx * 84;
      return `
        <rect x="${px}" y="${y + 74}" width="78" height="18" rx="4" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="1" />
        <text x="${px + 39}" y="${y + 86.5}" text-anchor="middle" font-size="10" font-weight="400" fill="${theme.textSecondary}">${escapeXml(tech)}</text>
      `;
    });

    return `
      <g>
        <rect x="${x}" y="${y}" width="400" height="102" rx="12" fill="${theme.surfaceBg}" stroke="${theme.border}" stroke-width="1.2" />
        ${sqDots.join('\n        ')}
        <text x="${x + 74}" y="${y + 24}" font-size="13.5" font-weight="700" fill="${theme.textPrimary}">${escapeXml(proj.name)}</text>
        <text x="${x + 384}" y="${y + 23}" text-anchor="end" font-size="10" font-weight="700" fill="${theme.accentSoft}">${escapeXml(tagText)}</text>
        <text x="${x + 16}" y="${y + 44}" font-size="11" font-weight="400" fill="${theme.textSecondary}">${escapeXml(lines[0] || '')}</text>
        <text x="${x + 16}" y="${y + 59}" font-size="11" font-weight="400" fill="${theme.textSecondary}">${escapeXml(lines[1] || '')}</text>
        ${stackPills.join('\n        ')}
      </g>
    `;
  });

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <text x="32" y="38" font-size="13" font-weight="700" fill="${theme.textPrimary}">FEATURED PROJECTS // 04</text>
    <text x="848" y="38" text-anchor="end" font-size="11" font-weight="400" fill="${theme.textMuted}">full-stack builds</text>
    <line x1="32" y1="54" x2="848" y2="54" stroke="${theme.border}" stroke-width="1" />
    ${cards.join('\n    ')}
  `;

  return buildSvgDocument({
    width,
    height,
    title: `${config.displayName} Featured Projects`,
    fontCss,
    css,
    body
  });
}
