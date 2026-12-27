function pictureBlock(cardName, altText) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${cardName}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./profile/cards/${cardName}-light.svg" />
  <img alt="${altText}" src="./profile/cards/${cardName}-dark.svg" width="100%" />
</picture>`;
}

export function generateReadme(config, ghData) {
  const projectLinks = (config.featuredProjects || [])
    .map((p) => {
      const repoUrl = ghData.repoMap?.[p.repo?.toLowerCase()]?.url || p.url;
      return `[**${p.name}**](${repoUrl})`;
    })
    .join(' · ');

  const socialLinks = (config.socials || [])
    .map((s) => `[**${s.label}**](${s.url})`)
    .join(' · ');

  const dataNote = ghData.isSampleData
    ? '_Displaying **Sample Data** until `GITHUB_TOKEN` is provided or GitHub Actions runs._'
    : `_Live GitHub GraphQL stats updated automatically for **@${config.username}**._`;

  return `<div align="center">

${pictureBlock('header', `${config.displayName} - ${config.role}`)}

${pictureBlock('about', `${config.displayName} Git Commit History`)}

${pictureBlock('stack', `${config.displayName} Technology Stack`)}

${pictureBlock('stats', `${config.displayName} GitHub Statistics`)}

${pictureBlock('languages', `${config.displayName} Programming Language Contribution Grid`)}

${pictureBlock('streak', `${config.displayName} GitHub Contribution Streak`)}

${pictureBlock('projects', `${config.displayName} Featured Projects`)}

${projectLinks}

${pictureBlock('socials', `${config.displayName} Social Links`)}

${socialLinks}

${pictureBlock('footer', `${config.displayName} Animated Terminal Footer`)}

${dataNote}

</div>
`;
}
