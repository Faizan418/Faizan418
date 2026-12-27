import { escapeXml } from './utils.js';

export function generatePreviewHtml(config, cardNames, ghData) {
  const cardsJson = JSON.stringify(cardNames);
  const socialLinks = (config.socials || [])
    .map(
      (s) =>
        `<a class="pill" href="${escapeXml(s.url)}" target="_blank" rel="noreferrer">${escapeXml(s.label)} (${escapeXml(s.handle)})</a>`
    )
    .join('\n        ');

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeXml(config.displayName)} (@${escapeXml(config.username)}) — Profile Preview</title>
  <style>
    :root {
      --bg: #0b0706;
      --surface: #130d0b;
      --border: #30201b;
      --text: #f7f1ee;
      --muted: #a69289;
      --accent: #ff2436;
    }
    html[data-theme="light"] {
      --bg: #faf6f4;
      --surface: #f3ece8;
      --border: #d6c4bc;
      --text: #1c120f;
      --muted: #6e5950;
      --accent: #d61324;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 48px;
      background: var(--bg);
      color: var(--text);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      transition: background 0.2s ease, color 0.2s ease;
    }
    .toolbar {
      max-width: 880px;
      margin: 0 auto 20px;
      padding: 12px 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .controls {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    button {
      cursor: pointer;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      padding: 7px 12px;
      border-radius: 8px;
      font: inherit;
      font-size: 12px;
      font-weight: 700;
    }
    button.active {
      border-color: var(--accent);
      color: var(--accent);
    }
    .stack {
      max-width: 880px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .card-frame {
      width: 100%;
    }
    .card-frame img, .card-frame object {
      width: 100%;
      display: block;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin: 4px 0;
    }
    .pill {
      color: var(--text);
      text-decoration: none;
      border: 1px solid var(--border);
      background: var(--surface);
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 12px;
    }
    .pill:hover {
      border-color: var(--accent);
      color: var(--accent);
    }
    .meta {
      font-size: 12px;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong>${escapeXml(config.displayName)}</strong>
      <span class="meta"> // @${escapeXml(config.username)} (${escapeXml(ghData.sourceLabel)})</span>
    </div>
    <div class="controls">
      <button id="themeBtn" type="button">Theme: Dark</button>
      <button id="replayBtn" type="button">Replay Animations</button>
    </div>
  </div>

  <div class="stack" id="cardsContainer"></div>

  <div class="stack" style="margin-top: 16px;">
    <div class="links">
      ${socialLinks}
    </div>
  </div>

  <script>
    const cardNames = ${cardsJson};
    const container = document.getElementById('cardsContainer');
    const themeBtn = document.getElementById('themeBtn');
    const replayBtn = document.getElementById('replayBtn');
    let currentTheme = 'dark';
    let cacheBust = Date.now();

    function renderCards() {
      container.innerHTML = '';
      for (const name of cardNames) {
        const wrap = document.createElement('div');
        wrap.className = 'card-frame';
        const img = document.createElement('img');
        img.alt = name + ' (' + currentTheme + ')';
        img.src = '../profile/cards/' + name + '-' + currentTheme + '.svg?t=' + cacheBust;
        wrap.appendChild(img);
        container.appendChild(wrap);
      }
    }

    themeBtn.addEventListener('click', () => {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', currentTheme);
      themeBtn.textContent = 'Theme: ' + (currentTheme === 'dark' ? 'Dark' : 'Light');
      renderCards();
    });

    replayBtn.addEventListener('click', () => {
      cacheBust = Date.now();
      renderCards();
    });

    renderCards();
  </script>
</body>
</html>
`;
}
