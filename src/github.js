const GITHUB_GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';

const PROFILE_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      login
      name
      followers {
        totalCount
      }
      following {
        totalCount
      }
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: STARGAZERS, direction: DESC }) {
        totalCount
        nodes {
          name
          url
          stargazerCount
          forkCount
          primaryLanguage {
            name
            color
          }
          languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
                color
              }
            }
          }
        }
      }
      contributionsCollection {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalRepositoryContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

function computeStreaks(days) {
  let longest = 0;
  let longestStart = '';
  let longestEnd = '';
  let run = 0;
  let runStart = '';

  for (const day of days) {
    if (day.contributionCount > 0) {
      if (run === 0) {
        runStart = day.date;
      }
      run += 1;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      run = 0;
      runStart = '';
    }
  }

  let current = 0;
  let currentStart = '';
  let currentEnd = '';
  for (let i = days.length - 1; i >= 0; i -= 1) {
    const day = days[i];
    if (day.contributionCount > 0) {
      if (current === 0) {
        currentEnd = day.date;
      }
      current += 1;
      currentStart = day.date;
    } else if (i === days.length - 1) {
      // Allow today to have 0 contributions so far without breaking yesterday's active streak
      continue;
    } else {
      break;
    }
  }

  return {
    currentStreak: current,
    currentRange: current > 0 ? `${currentStart} -> ${currentEnd}` : 'No active streak',
    longestStreak: longest,
    longestRange: longest > 0 ? `${longestStart} -> ${longestEnd}` : 'N/A'
  };
}

function buildSampleData(username) {
  const weeks = [];
  const baseDate = new Date('2026-07-05T00:00:00Z');
  const pattern = [0, 1, 2, 3, 4, 2, 1, 3, 4, 4, 2, 0, 1, 3];

  for (let w = 0; w < 26; w += 1) {
    const contributionDays = [];
    for (let d = 0; d < 7; d += 1) {
      const dt = new Date(baseDate.getTime() + (w * 7 + d) * 86400000);
      const count = pattern[(w * 3 + d * 5) % pattern.length];
      const levelMap = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
      contributionDays.push({
        date: dt.toISOString().slice(0, 10),
        contributionCount: count * 2,
        contributionLevel: levelMap[count]
      });
    }
    weeks.push({ contributionDays });
  }

  return {
    isSampleData: true,
    sourceLabel: 'SAMPLE DATA',
    username,
    stats: {
      totalContributions: 842,
      totalCommits: 614,
      pullRequests: 48,
      issues: 29,
      repositories: 24,
      starsEarned: 67,
      followers: 42
    },
    languages: [
      { name: 'JavaScript', percentage: 44.2, size: 442 },
      { name: 'HTML', percentage: 19.6, size: 196 },
      { name: 'CSS', percentage: 16.4, size: 164 },
      { name: 'TypeScript', percentage: 9.8, size: 98 },
      { name: 'Shell', percentage: 5.5, size: 55 },
      { name: 'Other', percentage: 4.5, size: 45 }
    ],
    streak: {
      totalContributions: 842,
      currentStreak: 14,
      currentRange: '2026-12-14 -> 2026-12-27',
      longestStreak: 31,
      longestRange: '2026-09-02 -> 2026-10-02',
      weeks
    },
    repoMap: {}
  };
}

export async function fetchGitHubProfileData(username) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) {
    return buildSampleData(username);
  }

  try {
    const response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': `${username}-profile-readme`
      },
      body: JSON.stringify({
        query: PROFILE_QUERY,
        variables: { login: username }
      })
    });

    if (!response.ok) {
      throw new Error(`GitHub GraphQL HTTP ${response.status}`);
    }

    const payload = await response.json();
    if (payload.errors?.length || !payload.data?.user) {
      throw new Error(payload.errors?.[0]?.message || 'User not found in GraphQL response');
    }

    const user = payload.data.user;
    const repos = user.repositories.nodes || [];
    const starsEarned = repos.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);

    const langTotals = new Map();
    const repoMap = {};
    for (const repo of repos) {
      repoMap[repo.name.toLowerCase()] = {
        name: repo.name,
        url: repo.url,
        stars: repo.stargazerCount || 0,
        forks: repo.forkCount || 0,
        language: repo.primaryLanguage?.name || null
      };
      for (const edge of repo.languages?.edges || []) {
        const langName = edge.node?.name;
        if (!langName) continue;
        langTotals.set(langName, (langTotals.get(langName) || 0) + edge.size);
      }
    }

    const totalLangBytes = [...langTotals.values()].reduce((a, b) => a + b, 0) || 1;
    const sortedLangs = [...langTotals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, size]) => ({
        name,
        size,
        percentage: Number(((size / totalLangBytes) * 100).toFixed(1))
      }));

    const cc = user.contributionsCollection;
    const weeks = cc.contributionCalendar.weeks || [];
    const allDays = weeks.flatMap((w) => w.contributionDays || []);
    const streakInfo = computeStreaks(allDays);

    return {
      isSampleData: false,
      sourceLabel: 'LIVE GITHUB API',
      username: user.login,
      stats: {
        totalContributions: cc.contributionCalendar.totalContributions || 0,
        totalCommits: (cc.totalCommitContributions || 0) + (cc.restrictedContributionsCount || 0),
        pullRequests: cc.totalPullRequestContributions || 0,
        issues: cc.totalIssueContributions || 0,
        repositories: user.repositories.totalCount || repos.length,
        starsEarned,
        followers: user.followers?.totalCount || 0
      },
      languages: sortedLangs,
      streak: {
        totalContributions: cc.contributionCalendar.totalContributions || 0,
        ...streakInfo,
        weeks: weeks.slice(-26)
      },
      repoMap
    };
  } catch (error) {
    console.warn(`[github] Falling back to Sample Data: ${error.message}`);
    return buildSampleData(username);
  }
}
