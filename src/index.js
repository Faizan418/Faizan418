import fs from 'node:fs/promises';
import path from 'node:path';
import { themes } from './theme.js';
import { extractPortraitGrid } from './utils.js';
import { fetchGitHubProfileData } from './github.js';
import { renderHeaderCard } from './cards/header.js';
import { renderAboutCard } from './cards/about.js';
import { renderStackCard } from './cards/stack.js';
import { renderStatsCard } from './cards/stats.js';
import { renderLanguagesCard } from './cards/languages.js';
import { renderStreakCard } from './cards/streak.js';
import { renderProjectsCard } from './cards/projects.js';
import { renderSocialsCard } from './cards/socials.js';
import { renderFooterCard } from './cards/footer.js';
import { generateReadme } from './readme.js';
import { generatePreviewHtml } from './preview.js';

const ROOT_DIR = process.cwd();
const CONFIG_PATH = path.join(ROOT_DIR, 'profile', 'config.json');
const CARDS_DIR = path.join(ROOT_DIR, 'profile', 'cards');
const PREVIEW_DIR = path.join(ROOT_DIR, 'preview');

async function main() {
  const rawConfig = await fs.readFile(CONFIG_PATH, 'utf8');
  const config = JSON.parse(rawConfig);

  await fs.mkdir(CARDS_DIR, { recursive: true });
  await fs.mkdir(PREVIEW_DIR, { recursive: true });

  const [portraitGrid, ghData] = await Promise.all([
    extractPortraitGrid(config.avatarPath, 40),
    fetchGitHubProfileData(config.username)
  ]);

  console.log(`[generate] GitHub data source: ${ghData.sourceLabel}`);

  const cardBuilders = [
    ['header', (theme) => renderHeaderCard(config, theme, portraitGrid)],
    ['about', (theme) => renderAboutCard(config, theme)],
    ['stack', (theme) => renderStackCard(config, theme)],
    ['stats', (theme) => renderStatsCard(config, theme, ghData)],
    ['languages', (theme) => renderLanguagesCard(config, theme, ghData)],
    ['streak', (theme) => renderStreakCard(config, theme, ghData)],
    ['projects', (theme) => renderProjectsCard(config, theme, ghData)],
    ['socials', (theme) => renderSocialsCard(config, theme)],
    ['footer', (theme) => renderFooterCard(config, theme)]
  ];

  const writeTasks = [];
  for (const [cardName, builder] of cardBuilders) {
    for (const themeName of ['dark', 'light']) {
      const theme = themes[themeName];
      writeTasks.push(
        builder(theme).then((svg) =>
          fs.writeFile(path.join(CARDS_DIR, `${cardName}-${themeName}.svg`), svg, 'utf8')
        )
      );
    }
  }

  await Promise.all(writeTasks);

  const readmeContent = generateReadme(config, ghData);
  await fs.writeFile(path.join(ROOT_DIR, 'README.md'), readmeContent, 'utf8');

  const cardNames = cardBuilders.map(([name]) => name);
  const previewHtml = generatePreviewHtml(config, cardNames, ghData);
  await fs.writeFile(path.join(PREVIEW_DIR, 'index.html'), previewHtml, 'utf8');

  console.log(`[generate] Wrote ${cardNames.length * 2} SVGs, README.md, and preview/index.html`);
}

main().catch((err) => {
  console.error('[generate] Failed:', err);
  process.exitCode = 1;
});
