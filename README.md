# rubensousadinis.github.io

Personal site and blog. Next.js, exported as static files to the `master` branch, which GitHub Pages serves.
This branch holds the source.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3303, drafts included
pnpm test         # vitest
pnpm type-check
```

`GITHUB_TOKEN` in `.env.local` (git-ignored) fills the activity section with real numbers; without it the
section falls back to the sample data in `lib/data.ts`.

## Write a post

Add `content/posts/<slug>.md`. The file name is the URL: `/blog/<slug>/`.

```markdown
---
title: "The title"
description: "One or two sentences for the list, the feed and link previews."
date: 2026-12-15
draft: true        # optional: shown in `pnpm dev`, left out of the build
---

Markdown (GitHub-flavoured). `##` headings render as man-page section heads. Raw HTML is dropped.
```

The home page lists the latest three under WRITING; `/blog/` lists all; `/blog/feed.xml` is the RSS feed.
A post with missing front matter fails the build.

## Deploy

```bash
pnpm ship         # next build, then push out/ to master
```
