import { GITHUB as MOCK } from "./data";
import type { GithubData, GithubRepo, LanguageMix } from "./data";

const LOGIN = "RubenSousaDinis";
const REVALIDATE = 86400; // 24 hours
const MAX_LANGS = 4; // the monochrome bar has four shades

function restHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function ghGet<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: restHeaders(),
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) throw new Error(`GitHub REST ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export interface RawRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
}

interface RawUser {
  public_repos: number;
  followers: number;
}

interface ContributionWeek {
  contributionDays: { contributionCount: number }[];
}

async function fetchContributions(): Promise<{
  total: number;
  streak: { current: number; longest: number };
} | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;

  const to = new Date();
  const from = new Date(to);
  from.setFullYear(from.getFullYear() - 1);

  const query = `{
    user(login: "${LOGIN}") {
      contributionsCollection(from: "${from.toISOString()}", to: "${to.toISOString()}") {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { contributionCount } }
        }
      }
    }
  }`;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
    next: { revalidate: REVALIDATE },
  });

  if (!res.ok) return null;
  const json = (await res.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            totalContributions: number;
            weeks: ContributionWeek[];
          };
        };
      };
    };
  };
  const calendar =
    json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) return null;

  // Streaks from daily counts in chronological order
  const days = calendar.weeks.flatMap((w) =>
    w.contributionDays.map((d) => d.contributionCount),
  );
  let current = 0;
  let longest = 0;
  let run = 0;
  let foundBreak = false;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i] > 0) {
      run++;
      if (!foundBreak) current = run;
    } else {
      foundBreak = true;
      longest = Math.max(longest, run);
      run = 0;
    }
  }
  longest = Math.max(longest, run, current);

  return { total: calendar.totalContributions, streak: { current, longest } };
}

export function formatPushed(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 14) return `${days}d ago`;
  return `${weeks}w ago`;
}

export function toRepo(r: RawRepo): GithubRepo {
  return {
    name: r.name,
    url: r.html_url,
    lang: r.language ?? "Other",
    desc: r.description ?? "",
    pushed: formatPushed(r.pushed_at),
  };
}

// Throwaway trip-planner repos (trip-03afd05031, …) — noise, not work.
const HIDDEN = /^trip-/;

/** Newest five repos worth showing, from a pushed-desc list. */
export function recentRepos(repos: RawRepo[]): GithubRepo[] {
  return repos
    .filter((r) => !HIDDEN.test(r.name))
    .slice(0, 5)
    .map(toRepo);
}

function languageMix(repos: RawRepo[]): LanguageMix[] {
  // Share of own repos per primary language
  const counts: Record<string, number> = {};
  for (const r of repos) {
    if (r.language) counts[r.language] = (counts[r.language] ?? 0) + 1;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return [];

  let ranked = Object.entries(counts).sort(([, a], [, b]) => b - a);
  if (ranked.length > MAX_LANGS) {
    const rest = ranked.slice(MAX_LANGS - 1).reduce((sum, [, n]) => sum + n, 0);
    ranked = [...ranked.slice(0, MAX_LANGS - 1), ["Other", rest]];
  }
  const mix = ranked.map(([lang, n]) => ({
    lang,
    pct: Math.round((n / total) * 100),
  }));
  // Fix rounding so percentages sum to 100
  mix[0].pct += 100 - mix.reduce((s, l) => s + l.pct, 0);
  return mix;
}

export async function getGithubData(): Promise<GithubData> {
  try {
    const [user, repos, contributions] = await Promise.all([
      ghGet<RawUser>(`/users/${LOGIN}`),
      ghGet<RawRepo[]>(
        `/users/${LOGIN}/repos?per_page=100&sort=pushed&type=owner`,
      ),
      fetchContributions(),
    ]);

    const ownRepos = repos.filter((r) => !r.fork && !HIDDEN.test(r.name));

    return {
      handle: LOGIN,
      url: `https://github.com/${LOGIN}`,
      totals: {
        contributions: contributions?.total ?? MOCK.totals.contributions,
        repos: user.public_repos,
        stars: ownRepos.reduce((sum, r) => sum + r.stargazers_count, 0),
        followers: user.followers,
      },
      streak: contributions?.streak ?? MOCK.streak,
      recentRepos: recentRepos(repos),
      languageMix: languageMix(ownRepos),
    };
  } catch {
    return MOCK;
  }
}
