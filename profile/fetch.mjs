import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, "config.json");
const DATA_DIR = path.join(__dirname, "data");
const OUTPUT_PATH = path.join(DATA_DIR, "github.json");

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

async function graphqlRequest(query, variables, token) {
  const res = await fetch(GITHUB_GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "profile-svg-cards-fetcher",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${body.slice(0, 400)}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data;
}

const OVERVIEW_QUERY = `
  query($login: String!) {
    user(login: $login) {
      login
      name
      createdAt
      followers {
        totalCount
      }
      pullRequests(states: [OPEN, CLOSED, MERGED]) {
        totalCount
      }
      issues(states: [OPEN, CLOSED]) {
        totalCount
      }
      repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
        totalCount
      }
      contributionsCollection {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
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

const REPOS_PAGE_QUERY = `
  query($login: String!, $cursor: String) {
    user(login: $login) {
      repositories(
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
        first: 100
        after: $cursor
        orderBy: { field: UPDATED_AT, direction: DESC }
      ) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          name
          stargazerCount
          forkCount
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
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
    }
  }
`;

async function fetchAllRepos(login, token) {
  const repos = [];
  let cursor = null;
  while (true) {
    const data = await graphqlRequest(REPOS_PAGE_QUERY, { login, cursor }, token);
    const connection = data?.user?.repositories;
    if (!connection) break;
    repos.push(...(connection.nodes ?? []));
    if (!connection.pageInfo?.hasNextPage) break;
    cursor = connection.pageInfo.endCursor;
  }
  return repos;
}

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    console.log(
      "GITHUB_TOKEN is not set — skipping live fetch. Existing profile/data/github.json (if any) will be used, otherwise sample data will be rendered."
    );
    return;
  }

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, "utf8"));
  const login = config.username;
  if (!login) {
    throw new Error("Missing 'username' in profile/config.json");
  }

  console.log(`Fetching public GitHub data for ${login}...`);
  const overview = await graphqlRequest(OVERVIEW_QUERY, { login }, token);
  const user = overview?.user;
  if (!user) {
    throw new Error(`GitHub user '${login}' not found.`);
  }

  const repos = await fetchAllRepos(login, token);
  let stars = 0;
  let forks = 0;
  const languageMap = new Map();

  for (const repo of repos) {
    stars += repo.stargazerCount ?? 0;
    forks += repo.forkCount ?? 0;
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge.node?.name;
      if (!name) continue;
      const prev = languageMap.get(name) ?? { name, size: 0, color: edge.node?.color ?? null };
      prev.size += edge.size ?? 0;
      languageMap.set(name, prev);
    }
  }

  const languages = [...languageMap.values()]
    .filter((l) => l.size > 0)
    .sort((a, b) => b.size - a.size);

  const collection = user.contributionsCollection;
  const calendar = collection.contributionCalendar;

  const payload = {
    isSample: false,
    fetchedAt: new Date().toISOString(),
    login: user.login,
    stats: {
      commits: collection.totalCommitContributions ?? 0,
      prs: Math.max(user.pullRequests?.totalCount ?? 0, collection.totalPullRequestContributions ?? 0),
      issues: Math.max(user.issues?.totalCount ?? 0, collection.totalIssueContributions ?? 0),
      stars,
      repos: user.repositories?.totalCount ?? repos.length,
      followers: user.followers?.totalCount ?? 0,
      forks,
      reviews: collection.totalPullRequestReviewContributions ?? 0,
    },
    calendar: {
      totalContributions: calendar.totalContributions ?? 0,
      weeks: calendar.weeks ?? [],
    },
    languages,
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`Saved GitHub data to ${OUTPUT_PATH}`);
  console.log(
    `Summary: ${payload.stats.commits} commits, ${payload.stats.prs} PRs, ${payload.stats.issues} issues, ${payload.stats.stars} stars, ${payload.stats.repos} repos, ${payload.stats.followers} followers, ${languages.length} languages.`
  );
}

main().catch((err) => {
  console.error("Failed to fetch GitHub data:", err);
  process.exit(1);
});
