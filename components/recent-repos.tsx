"use client";

import { useEffect, useState } from "react";
import type { GithubRepo } from "@/lib/data";
import { type RawRepo, recentRepos } from "@/lib/github";

// The site is a static export, so the build-time list goes stale between
// deploys. Refresh it from the public API on load; keep the baked-in list
// if that fails or is rate-limited.
export function RecentRepos({
  handle,
  initial,
}: { handle: string; initial: GithubRepo[] }) {
  const [repos, setRepos] = useState(initial);

  useEffect(() => {
    // Over-fetch: hidden repos are filtered out before taking five.
    fetch(
      `https://api.github.com/users/${handle}/repos?sort=pushed&per_page=30`,
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d: RawRepo[] | null) => {
        const fresh = Array.isArray(d) ? recentRepos(d) : [];
        if (fresh.length) setRepos(fresh);
      })
      .catch(() => {});
  }, [handle]);

  return repos.map((r) => (
    <a
      key={r.name}
      href={r.url}
      target="_blank"
      rel="noopener"
      className="repo"
    >
      <span className="repo-name">
        {r.name}
        <span className="repo-desc">{r.desc}</span>
      </span>
      <span className="repo-meta">
        {r.lang} · {r.pushed}
      </span>
    </a>
  ));
}
