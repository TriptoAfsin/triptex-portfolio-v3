import "server-only";
import snapshot from "@/data/github-snapshot.json";
import { projects, starOwners, starsFallback, type Project } from "@/data/site";

/** One week of [date, count, level 0-4] days. */
export type CalWeek = [string, number, number][];
export type Calendars = Record<string, CalWeek[]>;

const LEVEL: Record<string, number> = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const YEARS = ["2026", "2025", "2024"];

type GqlCal = { contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[] } };

function toWeeks(c: GqlCal): CalWeek[] {
  return c.contributionCalendar.weeks.map(w => w.contributionDays.map(d => [d.date, d.contributionCount, LEVEL[d.contributionLevel] ?? 0]));
}

/**
 * Contribution calendars for the last 12 months and each recent year.
 * Uses the GitHub GraphQL API when a token is set (it includes private-repo counts), refreshed every
 * 6 hours. Falls back to the bundled snapshot so the page never waits on, or breaks because of, GitHub.
 */
export async function getCalendars(): Promise<Calendars> {
  const token = process.env.GITHUB_PAT_TOKEN || process.env.GITHUB_TOKEN;
  const fallback = snapshot.ranges as unknown as Calendars;
  if (!token) return fallback;
  const fields = "contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}";
  const query = `{viewer{last:contributionsCollection{${fields}} ${YEARS.map(y =>
    `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){${fields}}`).join(" ")}}}`;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "triptex.me" },
      body: JSON.stringify({ query }),
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    const v = json?.data?.viewer;
    if (!v?.last) return fallback;
    const out: Calendars = { "12m": toWeeks(v.last) };
    for (const y of YEARS) if (v[`y${y}`]) out[y] = toWeeks(v[`y${y}`]);
    return out;
  } catch {
    return fallback;
  }
}

/**
 * Projects with live star counts, most-starred first. One GraphQL call for every repo, refreshed every
 * 6 hours; any repo GitHub doesn't answer for keeps the star count written in data/site.
 */
export async function getProjects(): Promise<Project[]> {
  const token = process.env.GITHUB_PAT_TOKEN || process.env.GITHUB_TOKEN;
  const sorted = (list: Project[]) => [...list].sort((a, b) => b.stars - a.stars);
  if (!token) return sorted(projects);
  const repos = projects.map(p => new URL(p.url).pathname.split("/").filter(Boolean));
  const query = `{${repos.map(([owner, name], i) =>
    `r${i}:repository(owner:${JSON.stringify(owner)},name:${JSON.stringify(name)}){stargazerCount}`).join(" ")}}`;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "triptex.me" },
      body: JSON.stringify({ query }),
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return sorted(projects);
    const data = (await res.json())?.data ?? {};
    return sorted(projects.map((p, i) => {
      const live = data[`r${i}`]?.stargazerCount;
      return typeof live === "number" ? { ...p, stars: live } : p;
    }));
  } catch {
    return sorted(projects);
  }
}

/**
 * Stars across every public, non-fork repo of both GitHub accounts. Repos come most-starred first, so
 * the first 100 per account hold the whole total. Falls back unless every account answers.
 */
export async function getTotalStars(): Promise<number> {
  const token = process.env.GITHUB_PAT_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) return starsFallback;
  const query = `{${starOwners.map((o, i) =>
    `o${i}:repositoryOwner(login:${JSON.stringify(o)}){repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:STARGAZERS,direction:DESC}){nodes{stargazerCount}}}`).join(" ")}}`;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "triptex.me" },
      body: JSON.stringify({ query }),
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return starsFallback;
    const data = (await res.json())?.data ?? {};
    let total = 0;
    for (let i = 0; i < starOwners.length; i++) {
      const nodes: { stargazerCount: number }[] | undefined = data[`o${i}`]?.repositories?.nodes;
      if (!nodes) return starsFallback;
      for (const n of nodes) total += n.stargazerCount;
    }
    return total || starsFallback;
  } catch {
    return starsFallback;
  }
}
