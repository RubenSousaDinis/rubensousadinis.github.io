/** One row of the career `git log --graph`. The flags draw the two lanes
 *  (main = work, edu = Técnico) above/below the node, and which lane the
 *  node sits on. */
export interface HistoryEntry {
  dates: string;
  role: string;
  ref?: string;
  org: string;
  kind: string;
  len: string;
  desc: string;
  node: "main" | "edu";
  mainTop?: boolean;
  mainBottom?: boolean;
  eduTop?: boolean;
  eduBottom?: boolean;
}

export interface Project {
  name: string;
  url: string;
  status: "live" | "building" | "archived";
  year: string;
  role: string;
  desc: string;
  stack: string[];
}

export interface GithubRepo {
  name: string;
  url: string;
  lang: string;
  desc: string;
  pushed: string;
}

export interface LanguageMix {
  lang: string;
  pct: number;
}

export interface GithubData {
  handle: string;
  url: string;
  totals: {
    contributions: number;
    repos: number;
    stars: number;
    followers: number;
  };
  streak: {
    current: number;
    longest: number;
  };
  recentRepos: GithubRepo[];
  languageMix: LanguageMix[];
}

export interface ContactLink {
  ref: string;
  handle: string;
  url: string;
}

export const EMAIL = "ruben.sousa.dinis@gmail.com";

export const HISTORY: HistoryEntry[] = [
  {
    dates: "2022 — now",
    role: "Senior Software Engineer",
    ref: "(HEAD → main)",
    org: "Talent Protocol",
    kind: "Full-time",
    len: "4 yrs",
    desc: "Building identity & reputation primitives for builders onchain.",
    node: "main",
    mainBottom: true,
  },
  {
    dates: "2019 — 2022",
    role: "Software Engineer / Squad Lead",
    org: "Lavanda",
    kind: "Full-time",
    len: "2 yrs 6 mos",
    desc: "Led a squad shipping property-management software to short-let operators.",
    node: "main",
    mainTop: true,
    mainBottom: true,
  },
  {
    dates: "2018 — 2019",
    role: "Team Leader",
    org: "Runtime Revolution",
    kind: "Full-time",
    len: "1 yr 7 mos",
    desc: "Leading a Rails consultancy team across multiple client engagements.",
    node: "main",
    mainTop: true,
    mainBottom: true,
  },
  {
    dates: "2016 — 2018",
    role: "Web Developer",
    org: "Runtime Revolution",
    kind: "Full-time",
    len: "1 yr 9 mos",
    desc: "Full-stack engineering on Ruby on Rails and React.",
    node: "main",
    mainTop: true,
    mainBottom: true,
  },
  {
    dates: "2015 — 2017",
    role: "MSc, Information Systems & Computer Eng.",
    ref: "(edu)",
    org: "Instituto Superior Técnico",
    kind: "Education",
    len: "2 yrs",
    desc: "Master's in Information Systems and Computer Engineering.",
    node: "edu",
    mainTop: true,
    mainBottom: true,
    eduBottom: true,
  },
  {
    dates: "2015 — 2016",
    role: "NGIN Test Automation",
    org: "Affinity / Celfocus",
    kind: "Contract",
    len: "1 yr 4 mos",
    desc: "Test automation on telco infrastructure.",
    node: "main",
    mainTop: true,
    eduTop: true,
    eduBottom: true,
  },
  {
    dates: "2012 — 2015",
    role: "BSc, Information Systems & Computer Eng.",
    ref: "(root)",
    org: "Instituto Superior Técnico",
    kind: "Education",
    len: "2 yrs 11 mos",
    desc: "Bachelor's in Information Systems and Computer Engineering.",
    node: "edu",
    eduTop: true,
  },
];

export const PROJECTS: Project[] = [
  {
    name: "Polygraph",
    url: "https://polygraph.so",
    status: "live",
    year: "2026",
    role: "side project",
    desc: "Grades MCP servers A–F by running them, not by trusting their README. Every grade ships with its evidence.",
    stack: ["TypeScript", "MCP", "Base"],
  },
  {
    name: "Onchain World Cup",
    url: "https://www.onchainworldcup.xyz",
    status: "live",
    year: "2026",
    role: "side project",
    desc: "A prediction game for the World Cup, built on Base. Friends, bragging rights, onchain receipts.",
    stack: ["Next.js", "Solidity", "Base"],
  },
  {
    name: "who-play",
    url: "https://www.who-play.com",
    status: "building",
    year: "2026",
    role: "side project",
    desc: "Pickup games without the WhatsApp chaos — RSVP, balanced teams and results for padel, football and friends, with a shared history that keeps the group coming back.",
    stack: ["TypeScript", "Next.js", "Expo", "Supabase"],
  },
  {
    name: "Talent Protocol",
    url: "https://talent.app",
    status: "live",
    year: "2022 →",
    role: "day job",
    desc: "The onchain professional network. I work across product engineering and reputation systems.",
    stack: ["Ruby on Rails", "React", "Ethereum", "Base"],
  },
];

// Fallback when the GitHub API is unreachable at build time. Snapshot of
// the real profile, not invented numbers.
export const GITHUB: GithubData = {
  handle: "RubenSousaDinis",
  url: "https://github.com/RubenSousaDinis",
  totals: {
    contributions: 1847,
    repos: 19,
    stars: 108,
    followers: 58,
  },
  streak: {
    current: 23,
    longest: 78,
  },
  recentRepos: [
    {
      name: "awesome-mcp-servers",
      url: "https://github.com/RubenSousaDinis/awesome-mcp-servers",
      lang: "Other",
      desc: "A collection of MCP servers.",
      pushed: "6d ago",
    },
    {
      name: "registry",
      url: "https://github.com/RubenSousaDinis/registry",
      lang: "Other",
      desc: "A community driven registry service for Model Context Protocol (MCP) servers.",
      pushed: "2w ago",
    },
    {
      name: "skills",
      url: "https://github.com/RubenSousaDinis/skills",
      lang: "Other",
      desc: "Bankr Skills equip builders with plug-and-play tools to build more powerful agents.",
      pushed: "2w ago",
    },
    {
      name: "agents-day-1",
      url: "https://github.com/RubenSousaDinis/agents-day-1",
      lang: "Other",
      desc: "",
      pushed: "11w ago",
    },
  ],
  languageMix: [
    { lang: "TypeScript", pct: 64 },
    { lang: "JavaScript", pct: 18 },
    { lang: "HTML", pct: 9 },
    { lang: "Python", pct: 9 },
  ],
};

export const LINKS: ContactLink[] = [
  { ref: "email", handle: EMAIL, url: `mailto:${EMAIL}` },
  {
    ref: "github",
    handle: "@RubenSousaDinis",
    url: "https://github.com/RubenSousaDinis",
  },
  {
    ref: "linkedin",
    handle: "/in/ruben-sousa-dinis",
    url: "https://www.linkedin.com/in/ruben-sousa-dinis",
  },
  { ref: "x", handle: "@RubenDinis12", url: "https://x.com/RubenDinis12" },
];
