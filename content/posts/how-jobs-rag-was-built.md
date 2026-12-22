---
title: "Search every Ashby job by meaning: how it's built, and how to build your own"
description: "Nine days, 151 merged pull requests, all written by Claude agents. RAG explained through a real app: chunks, embeddings, hybrid search, cited answers, evals, what lost, and how to fork it."
date: 2026-12-21
unlisted: true
---

[Last week](/blog/software-factory) I wrote about the company: seven Claude Code agents with me as the CEO. This post is about what it built.

jobs-rag is a search engine over open jobs at companies that hire through Ashby. You describe a job in plain words, or paste your CV, and every match comes back with its reasons quoted from the ad. I didn't write the code. In nine days the agents merged 151 pull requests, and it launches on 15 January.

**Try it: [jobs-rag-search.vercel.app](https://jobs-rag-search.vercel.app)**

Below: what it does, how it's put together, four pieces of code I think are worth stealing, the numbers that lost, and how to fork it and point it at your own companies. I've written it for a developer who knows web apps but hasn't built a RAG system, so each idea gets a short plain explanation before the code.

## What you'll learn

- [What RAG actually is](#what-rag-means-here), and why the model only sees a few passages, never the whole corpus
- [Why job ads are cut into chunks, and what an embedding is](#chunks-and-embeddings): text as a list of numbers where "close" means "similar meaning"
- [How a small model turns a sentence into search filters](#filters-a-model-writes-and-code-checks) without being trusted, and why that step is allowed to fail
- [Why keyword search and vector search each miss things, and how to fuse them](#1-hybrid-search-fuse-by-rank-not-by-score) with reciprocal rank fusion, in 15 lines
- [How to make a model cite one sentence of its source](#2-a-cv-match-that-cites-a-sentence-not-a-page), and treat its answer as untrusted
- [How to measure search with a gold set](#3-an-eval-with-three-numbers-and-rows-nobody-edits): recall, hit rate and MRR, and what each one hides
- [Why a timeout belongs around a whole step](#4-put-the-timeout-around-the-step-not-the-call), not around the one network call inside it
- [What lost in the eval](#the-numbers-including-what-lost), from halving the vectors to ranking old ads lower, and why I kept the losses
- [How to fork it](#fork-it-and-build-your-own) and run it on your own companies, starting with no API keys

## What it does

Two things.

**Search in plain words.** Type "remote staff backend in the EU, €120k+". A small model turns that into filter chips (workplace, region, salary floor, seniority, function, how recent) that you can edit. A hybrid search returns one card per job, with the matching passages marked and a link to the Ashby apply page. Editing a chip never calls a model.

**Match your CV.** Paste it, or pick a PDF, which is read into text in your browser and never uploaded as a file. You get up to 8 jobs, each with a verdict and 2 to 4 reasons. Each reason pairs a fact from your CV with a requirement from the ad, and the requirement is a quote you can tap to see in the ad.

No chat, no accounts, no alerts. If the results are wrong, you edit the chips.

I'm building it mainly to learn, and so others can learn from it too. I wanted a RAG product that is live, measured and public (my last one had 583 chunks and one user), and useful to anyone looking for a job, not just me. And the repo is a course: every PR ships a lesson on the RAG concept it built, and there are more than 40 so far.

## Who built it

The short version of last week's post: a CPO decides what gets built, a CTO decides how, and engineers do one pull request each in their own git worktree. The CTO merges only on evidence: commands it re-ran, screenshots, eval rows, and **break-it tests**, where it deletes the line a PR is about and checks that a test goes red.

Some numbers from nine days, from `gh` and the CTO's log:

- **151 merged PRs**, 12 to 20 December. 28 of them are the leaders' own state and log updates. The busiest days had 32 merges each.
- **Review rounds**, for the 43 PRs where the log records them: 17 merged on the first round, 23 needed a second, one a third, and two were rejected once before they merged.
- **A typical engineer PR** takes 50 to 110 tool calls, 15 to 25 minutes and 100k to 250k tokens.

The reasons PRs got sent back are the useful part. A crawler where a board that died kept its ETag and could stay empty forever. A rate-limit refund whose two conditions could be deleted without any test noticing. A public eval number that didn't say it was a floor. And an engineer who squashed its commits with `git reset --soft` after `main` had moved, which quietly undid another merged PR. A `git diff --stat` caught that one.

The CTO logs its own mistakes too. My favourite: a break-it loop that ran zero tests, because zsh doesn't split `$T` into words. It noticed because the count said 0 of 0. Its note to itself after another one, where it wrote that the screenshots matched before opening any: *"Look first, write second."*

## The architecture

```
Ashby public job boards (3,568 boards)
   │  daily crawl: fetch, diff, delete what was unlisted
   ▼
chunk by heading (median ~1,000 characters, repeats the previous paragraph)
   │
   ▼
Voyage voyage-4 embeddings (512 dimensions, stored cut to 256)
   │
   ▼
Postgres + pgvector, on my own hardware
   │  a small search service is the only way in
   ▼
Next.js on Vercel ── Haiku: query → filters, CV → search profile
                  └─ Opus: the match answer, with citations
```

After the first full crawl: **57,536 jobs and 486,137 chunks**, all embedded, 2.5 GB on disk.

If those boxes mean nothing to you yet, the next three parts walk down the diagram.

### What RAG means here

RAG stands for retrieval-augmented generation. The idea is simple: a language model doesn't know which jobs are open today, and you can't paste 57,536 ads into a prompt. So you **retrieve** first, with an ordinary search that returns a handful of relevant passages, and then hand only those passages to the model and ask it to answer from them.

The two halves are worth separating in your head, because they fail differently. If retrieval misses the right job, no model can recover it: the answer is built from what it was given. If retrieval finds it and the model misreads it, that's a generation problem. In jobs-rag the search page is pure retrieval: a model may read your query, but none writes the results. Only the CV match adds a generation step on top.

### Chunks and embeddings

An **embedding** is a list of numbers that stands for a piece of text. A model like Voyage's `voyage-4` is trained so that texts with similar meaning get lists that point in similar directions. Think of it as coordinates on a map with 512 axes instead of two: "build our payments API in Go" lands near "backend engineer, fintech", and far from "lead our brand campaigns". Search then means: embed the query, and find the stored vectors closest to it. "Closest" is measured as cosine distance, the angle between two vectors.

One vector for a whole ad doesn't work well. An ad covers the stack, the city, the salary and the holidays, and a single vector averages all of that into a blur. So each ad is cut into **chunks**, pieces that are each about one thing, and each chunk gets its own vector. The rules here: at most 1,500 characters, never cross a heading, and repeat a short last paragraph at the start of the next chunk so a fact on the boundary is whole somewhere. Each chunk is embedded with its heading path (`Company — Title › Section`), because a bullet like "- TDD or BDD" means nothing on its own. And every job gets one extra chunk the site writes itself, stating title, company, location, workplace and salary as plain sentences.

Vectors take space. Voyage trains its embeddings so that the first part of one is itself a usable embedding, which is why jobs-rag asks for 512 numbers and stores only the first 256. That halves the size. What it cost in quality is in [the numbers](#the-numbers-including-what-lost).

### Filters a model writes and code checks

Most job searches carry hard constraints: remote, in the EU, senior, over some salary. A vector can't enforce "over €120k"; a `WHERE` clause can. So a small, fast model (Haiku) reads the sentence and fills a fixed form: workplace, region, seniority, function, salary floor, how recent. The search then runs with those filters, and you see them as chips you can edit.

Two rules make that safe on a public page. The model's answer is **untrusted input**: it's held to a JSON schema, then checked again by our own code against the same closed lists every visitor's request goes through, and a value the lists don't know is dropped. And the step is **allowed to fail**: a refusal, a slow answer, broken JSON or a spent budget all fall back to "no filters, search the words as typed". Search never breaks because the model did. The prompt is scored against 30 invented sentences with the filters they should produce, written before the first call.
PRs [9a](https://github.com/RubenSousaDinis/jobs-rag/commit/f58b97d348fb) and [9b](https://github.com/RubenSousaDinis/jobs-rag/commit/710c67c52c9f) · lesson 10

Everything has to be free, and that decided the shape. Neon's free tier is 1 GB and the corpus is 2.5 GB, so the database runs on hardware I already own, behind a search service. The app on Vercel only talks to that service. Nobody signs in, so there are rate limits per address and for the whole site, and every model call goes through a ledger with hard caps: **$2 a day, $40 a month**.

## Four pieces worth stealing

Each one is a short excerpt from `main`, with the PR that built it and its lesson.

### 1. Hybrid search: fuse by rank, not by score

There are two ways to search text, and each misses what the other finds. **Keyword search** (Postgres full-text search here) matches the words you typed. It's great at exact terms like "Ruby" or "Kubernetes", and blind to a synonym: "server-side" won't find "backend". **Vector search** matches meaning, so it handles the synonym, but a rare exact word can get lost in the general meaning of the sentence. **Hybrid search** runs both and merges the results.

The merging is the hard part. Vector search gives you cosine distances, where lower is better. Postgres full-text search gives you `ts_rank_cd` scores, where higher is better and there's no ceiling. You can't add those two numbers, so don't. Use only each chunk's rank in each list: its score is the sum of 1 / (60 + rank) over the lists it appears in.

```ts
// src/lib/rag/fuse.ts
export const RRF_K = 60;

export function rrf<T extends { id: number | string }>(lists: readonly (readonly T[])[], k = RRF_K): Fused<T>[] {
  const byId = new Map<number | string, Fused<T>>();
  lists.forEach((list, l) => {
    list.forEach((item, i) => {
      let entry = byId.get(item.id);
      if (!entry) {
        entry = { item, score: 0, ranks: lists.map(() => null) };
        byId.set(item.id, entry);
      }
      entry.ranks[l] = i + 1;
      entry.score += 1 / (k + i + 1);
    });
  });
  // ...then sort by score, with ties broken by the best single rank, then the id
```

A chunk ranked 3rd by both searches beats one ranked 1st by one search and missing from the other. Two different kinds of search agreeing is worth more than one strong opinion.

The less obvious part: both sides take 200 chunks before fusing. You retrieve chunks but you show jobs, so the fused chunks are grouped by job (best chunk wins) and only then cut to 20 cards. Cut early and one long ad eats all your slots. The same function fuses the three searches behind a CV match. A third list was added later for rare words: "backend engineer ruby remote" used to return no Ruby job, because "ruby" was drowned out by the common words around it. The fix is an old one from search engines, inverse document frequency: a word counts for more the fewer passages contain it. "ruby" is in 0.15% of passages and "remote" in 8.2%, so "ruby" now weighs 6.5 against 2.5. On the pilot corpus the same query went from 0 Ruby jobs in its top 20 to 5.
[PR 5](https://github.com/RubenSousaDinis/jobs-rag/commit/a5fc00056f77) · lessons 05 and 06

### 2. A CV match that cites a sentence, not a page

A model that answers from retrieved text can still make things up. A **citation** is the defence: the model has to point at the exact passage that supports each claim, and the page shows you that passage. If a reason says "you've led a team of five; the ad asks for people leadership", you can tap the second half and see it in the ad. A claim with no citation, or a citation that doesn't say what the claim says, is something you can check, instead of something you have to trust.

The size of what gets cited matters. Cite a whole page and the reader has to hunt for the sentence that backs the claim. So the match sends Opus one `search_result` block per job, with citations turned on, and the CV after them. Block 0 is a facts line the site writes (title, company, location, pay). Every block after that is one sentence of the employer's ad. So when the model cites, it can only cite a sentence, and the page highlights exactly that sentence.

```ts
// src/lib/llm/match/answer-request.ts
/** One job as a search result: the facts first (block 0), then the ad's sentences (blocks 1..n). */
export function searchResultFor(job: MatchJob): SearchResultBlock {
  return {
    type: "search_result",
    source: jobSource(job.card.jobId),
    title: resultTitle(job),
    content: sentBlocks(job).map((b) => ({ type: "text" as const, text: b.text })),
    citations: { enabled: true },
  };
}
```

Each reason is written as "CV: one fact from the CV. Job: the requirement it meets", with the ad cited after "Job:". The parser treats the whole answer as untrusted. A section for a job that wasn't sent is dropped. A citation whose index or source doesn't match is dropped. A citation of block 0 is labelled as the site's words, never the employer's.

Moving from passage citations to sentence citations cut the median cited text from 673–927 characters to 109–151, on five synthetic CVs, at about $0.07 a match.
[PR 10a](https://github.com/RubenSousaDinis/jobs-rag/commit/584ac2ef02a1), [PR 10h](https://github.com/RubenSousaDinis/jobs-rag/commit/5b77c9145392) · lessons 10h and 11

### 3. An eval with three numbers and rows nobody edits

You can't improve search by looking at a few results and feeling good about them. An **eval** is a repeatable test for quality: a fixed list of questions, and for each one the answers a person decided are right. That list is the **gold set**, and each right answer is a gold label. Change the search, run the same questions, and compare the numbers. If a change makes one query look better and five others quietly worse, the eval sees it and your eyes don't.

Every retrieval change here is scored by `pnpm eval` against a gold set: each query lists the job ids that are right answers. Scoring is a pure function of the ranked cards:

```ts
// eval/score.ts, scoreQuery
  const ranks = q.answers.map(rankOf);
  const found = ranks.filter((r) => r !== null && r <= k).length;
  const first = cards.findIndex((card) => card.some((id) => q.answers.includes(id)));
  return {
    recall: q.answers.length === 0 ? 0 : found / q.answers.length,
    hit: found > 0,
    reciprocalRank: first === -1 ? 0 : 1 / (first + 1),
    // ...plus the ranks themselves, for the report
  };
```

Three numbers, because each one hides something the others show. Recall@10 is the share of all right answers in the top 10. Hit@10 is the share of queries with at least one, which is forgiving. MRR rewards a right answer at rank 1 over rank 5. A query with no answers throws instead of scoring 0, because a 0 reads like the search failed when it's the gold file that's wrong.

Every saved run is a row in `docs/eval-results.md` and on a public `/eval` page, and rows are never edited. A number you can quietly rerun until it looks good isn't a measurement.
[PR 6a](https://github.com/RubenSousaDinis/jobs-rag/commit/cc863e5abbfc) · lesson 07

### 4. Put the timeout around the step, not the call

This one isn't about RAG, but every RAG app has it: a search is a chain of slow steps (embed the query, check a cache, run three searches, fuse), and any of them can hang. A timeout on the Voyage request isn't a timeout on the step that contains it. Embedding a query also reads and writes a cache row in Postgres, and either can wait on a lock. So the search puts one deadline around the whole step, combined with the caller's abort:

```ts
// src/lib/rag/search.ts
  const embedStepSignal = () => {
    const deadline = AbortSignal.timeout(QUERY_EMBED_TIMEOUT_MS);
    return deps.signal ? AbortSignal.any([deps.signal, deadline]) : deadline;
  };
```

and every await in the step races it, so it stops waiting even on work that ignores the signal:

```ts
// src/lib/rag/query-cache.ts
function untilAborted<T>(work: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
  if (!signal) return work;
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason);
    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort, { once: true });
    work.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}
```

The cache read is cancelled in Postgres, not just abandoned, so it doesn't hold a connection the rest of the search needs. The write only gets waited on while there's time left, because a late write costs one future cache miss and nothing else. It merged on the first round, and five break-its each turned one to four tests red.
[PR 5s](https://github.com/RubenSousaDinis/jobs-rag/commit/ee011457a7ba) · lesson 5s

## The numbers, including what lost

**On a synthetic corpus** (199 jobs at 20 invented companies, 30 queries, no keys needed): recall@10 96.5%, MRR 0.904. That looks better than reality, because the corpus is ours and clean.

**On real ads** the problem is that jobs close every day, so a list of right answers pointing at the live corpus rots. The fix is to freeze a copy that never changes, and label it by **pooling**: run every ranking you want to compare, take each one's top 10, and grade only that union, because nobody can read 4,190 ads per question. I froze 179 boards (4,190 jobs) and graded the cards myself: 71 grades so far. The first real row: **the right job in the top 5 for 49.3% of answers, at least one right job in the top 5 for 80% of questions, MRR 0.741.** The 49.3% is a floor: 22 of the 71 cards aren't graded yet, and if they were all right it would be 78.7%.

**Speed**, on the full corpus: a plain search takes 327 ms at the median and 688 ms at p95. A CV match takes 11 to 21 seconds and costs $0.05 to $0.09.

Several changes lost. That's normal, and it's the most useful part of the eval: an idea that sounds right ("newer ads are better", "smaller vectors are free") gets a number, and the number decides. The losses stay in the repo, with their rows, because a course that only shows what worked teaches you to skip the measurement. What lost:

- **256 dimensions instead of 512.** Halving the stored vectors shrank the index from 577 MB to 352 MB. On the graded set, 512 scores 68.0% / 93.3% / 0.817 against 256's 49.3% / 80.0% / 0.741, and 5 of 50 right jobs fell out of the top 10. Whether 256 loses overall waits on 28 more grades. [PR 6d](https://github.com/RubenSousaDinis/jobs-rag/commit/5922aa20728e)
- **Ranking old ads lower.** Demoting ads older than 180 days dropped MRR from 0.904 to 0.844, because every answer that moved down was an old right answer. It's held, not merged.
- **Query parsing.** The query → filters prompt gets 269 or 270 of 270 fields right, depending on the run. Run-to-run noise was as big as the one change I adopted, which is worth knowing before you trust a one-field win.
- **Reranking and contextual retrieval** didn't win in my previous project, so they're out of scope here.

What I can't claim yet: the quality of the match answers isn't measured, only retrieval is. And you can rerun the synthetic numbers, but not the real-ads ones, because the snapshot holds real ads that I can't commit.

## What it costs

- **Claude Code** runs on my subscription. The app's own model calls come out of included API credits, capped at $40 a month. A query parse costs about $0.0004.
- **Voyage** free tokens: 200M for `voyage-4`. Embedding the whole corpus took 48.5M tokens over about 27 hours. The running total is about 64M. I added a card on 16 December because without one the rate limit (about 8,000 tokens a minute) would have finished the embed on the 21st. With it, it ran at about 60,000 a minute and finished on the 17th. Usage past 200M would now be billed, so the agents stop and ask me before 150M.
- **Hosting**: Vercel Hobby, Neon Free for the app's small database, GitHub Actions free minutes, and hardware I already own.

## Fork it and build your own

You need Node 22.11 or newer, pnpm 9 and Docker. The repo's `docker-compose.yml` starts Postgres with pgvector on port 55432, so it won't collide with one you already run.

**1. Run it with no keys.** This loads the synthetic corpus and scores the search against its gold set, for $0:

```sh
pnpm install
docker compose up -d db
pnpm dev:setup                 # migrate, load the fixture corpus, build word statistics
pnpm eval --corpus fixture     # recall@10, hit@10, MRR; --save appends a row
pnpm dev                       # http://localhost:3000
```

With no keys you get text search only. The fixture vectors aren't committed yet, so vector and hybrid search need a Voyage key.

**2. Add keys.** Copy `.env.example` to `.env.local` and set `VOYAGE_API_KEY`, `ANTHROPIC_API_KEY` and `IP_HASH_SECRET` (`openssl rand -hex 32`; without it the model-backed endpoints refuse every request). `pnpm dev` reads `.env.local`. The batch scripts below don't, so export the variables in your shell first, and set `VOYAGE_TOKEN_CEILING` too: it's the most tokens all runs against this database may spend, so a typo can't burn your free tier.

**3. Crawl some boards and embed them.**

```sh
pnpm tenants:sync              # fill the companies table with Ashby board slugs
pnpm crawl --limit 20 --no-embed
pnpm embed --dry-run           # what it would send and the estimated tokens, no call
pnpm embed --max-tokens 2000000
```

A real embed refuses to run without `--max-tokens`. There's no default budget on purpose.

For scale: the full corpus averaged about 128 tokens a chunk and 8 chunks a job. A 200-board pilot came to 4,191 jobs and about 4.3M tokens, roughly 2% of Voyage's free tier.

**4. Point it at your own companies.** `pnpm tenants:sync` reads an open list of Ashby tenants plus any slugs you add to `seeds/ashby-extra.txt`, one per line (the `{slug}` in Ashby's public job board URL). Be aware that `pnpm crawl --limit N` picks N boards from the whole table in a fixed order, not the ones you added. To crawl only yours today, skip `tenants:sync` and insert your slugs into the `companies` table yourself.

**5. Split it like production.** Locally the app searches the database in its own process. To put the database and search service on another machine, run `pnpm service` next to the database and point the app at it with `SEARCH_SERVICE_URL` and a shared `SEARCH_SERVICE_SECRET`. `deploy/README.md` is the checklist for both sides.

To measure your own corpus you need your own graded questions. The real-ads eval (`pnpm eval:snapshot`, `pnpm eval:pool`) is built around a frozen snapshot you grade by hand, and lesson 06b explains the method.

**And the agents.** The setup that wrote all this is in the repo too. `CLAUDE.md` is the handbook every agent reads first: roles, how work moves through GitHub labels, the PR format and the hard rules. `docs/company/factory-log.md` records every PR's review rounds and spend, which is the closest thing to a manual. To run the same team on your own idea:

```bash
claude plugin marketplace add mattpocock/skills
claude plugin install mattpocock-skills@mattpocock

claude plugin marketplace add RubenSousaDinis/software-factory
claude plugin install software-factory@software-factory
```

Then run `/factory-init` in your repo and start with `claude --agent software-factory:cpo`.

## What's left before 15 January

The crawl has to run green three days in a row, so the corpus is fresh every morning. I owe 28 more grades to settle 256 against 512. The CPO still has to walk search, the CV match and PDF upload on the deployed app, at phone and desktop widths, light and dark. Then the app and the repo go public together, with the first seven lessons final.

If you fork it, I want to know where the steps above broke for you. That's the one thing the agents can't test.

**[Try jobs-rag](https://jobs-rag-search.vercel.app)**, and tell me what it got wrong.
