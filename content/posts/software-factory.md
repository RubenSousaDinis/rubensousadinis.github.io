---
title: "A software company with one human in it"
description: "I run a team of seven Claude Code agents as a company: a CPO, a CTO, a CMO, a designer and three engineers. What the structure is, what broke, and what it cost."
date: 2026-12-15
---

Last weekend I started a company with seven employees, and none of them are people.

It's a Claude Code plugin I call **software-factory**. There's a CPO, a CTO and a CMO, a designer, and three engineers (frontend, backend, AI). I'm the CEO. I decide what we build, what we spend, and what goes public. They do the rest.

Its first project is jobs-rag: a search engine over open roles on Ashby job boards, where you describe a job in plain words, or paste your CV, and every match comes back with the passages that justify it. In its first four days the team merged 80 pull requests. Most of what follows comes from the log the CTO keeps of every one of them, including the parts that went wrong.

## The org chart is a technical constraint

```
                      CEO (me)
          ┌──────────────┼──────────────┐
         CPO            CTO            CMO
  what to build first  how it's built   users & revenue
       │           ┌─────┼─────┐
    Designer   Frontend Backend  AI
```

The shape comes from a rule in Claude Code: only the main session can start other agents. If the CTO is going to hand a brief to the backend engineer, the CTO has to be a main session. Same for the CPO and the designer. So each leader is its own session, and the leaders never call each other.

They talk through GitHub instead. The CPO writes a PRD and an issue and labels it `ready-for-build`. The CTO plans it, briefs an engineer, reviews the PR and merges it, then labels the issue `needs-acceptance`. The CPO walks through the feature as a user would and either labels it `shipped` or sends it back with the criterion that failed. The CMO picks up from `shipped`. Labels and issues outlive any session, I can read them from my phone, and nobody has to remember anything.

The CPO and CMO weren't there at the start. I added them after the first eight PRs, once it was obvious that the CTO was making product calls and nobody owned the launch.

## Two bars, on purpose

Agents write confident summaries whether or not the code works. So nothing merges on a claim, and there are two separate bars.

The CTO merges on evidence that **the code works**: the commands it re-ran and their output, a real run against real data, tests that fail when the code is broken on purpose. The CPO accepts on evidence that **a user can do the job**: the flow from the PRD, walked through the real interface. For a web app that's a browser at phone and desktop widths.

Code can pass the first bar and fail the second, and both happened.

**Tests on fakes lie.** The crawler's PR had passing tests, and its first real run failed on every board. The scripts connect through an ORM that replaces the database driver's date handling, and the tests used the bare driver. Now anything that touches a database, the network or a file format has to come with a real run.

**Break it to test the tests.** On risky code the CTO removes a guard and checks that a test goes red. On the crawler, a board that died kept its ETag, so if it came back unchanged it would answer `304` and stay empty forever. The fix came with two new tests. The CTO deleted the two lines of the fix, and exactly those two tests failed. On the search UI, the CTO tried 57 mutations and the tests caught 47, so the PR went back for the other ten.

## Most bugs start in the brief

The designer's first mock-up PR had 92 screenshots, 16 MB, in a repo that learners are meant to clone. The CTO sent it back, and then wrote in the log: *"The 16 MB was the brief's fault, not the designer's."* The brief asked for every state at two widths and two themes, and set no size budget.

This kept happening. When an engineer does something dumb, the cause is usually a gap in the brief. So every brief now carries budgets (API spend, committed file size, external requests), names the files to start from, and caps the work at about 150 tool calls. Every rejection goes in the log with its cause. A recent entry: an engineer can't run anything that needs an API key, because the permission system correctly refuses to let it read `.env`. So the brief now says who runs those steps.

## They push back

A team that does whatever the CEO says is only as good as the CEO's first idea. So the leaders are told to push back on requests in their lane and to propose at least one thing I didn't ask for in every session. Either way, the argument comes in a fixed shape: the claim, the evidence (marked *measured*, *observed* or *judgment*), a confidence level, what would change their mind, and what it costs to be wrong in each direction. Making up numbers or users is forbidden. "No evidence yet, and here's the cheapest way to get some" is a fine answer.

They push back once. If I still say no, they do it my way and write their dissent in `docs/company/decisions.md`, and they only bring it up again with new evidence. That keeps disagreement useful without stalling the work.

## Where the tokens went

The first version ran the leaders and the designer on the biggest model. We burned through the whole week's allowance in two days: 55% of it in one long CTO session, 41% in the designer.

Every turn re-reads the whole conversation, so on that project the agents read about 1.1 billion tokens of context and wrote about 7 million tokens of output. Output was a rounding error. What I was paying for was a long session reading its own history over and over.

So the fixes all cut context:

- Every agent runs on Opus by default. The bigger model is opt-in, per session, for a hard plan or review.
- Leaders delegate reading to sub-agents and read narrowly themselves.
- After two finished units of work, a leader writes its state to `docs/company/state/<role>.md` and asks me to `/clear`. Then it continues from that short file instead of a huge context.
- `factory-usage` shows where a project's tokens went, by model, role and session.

## What stays with me

Agents never publish, post, create accounts, upgrade a plan or spend money. They escalate with a recommendation, and I decide.

During the deploy, the CTO created the Vercel project, and on the Hobby plan Vercel's default protection leaves the production domain public. The address answered 200 for about four minutes before it was locked down. That build had no secrets in it and its pages were `noindex`, so nothing leaked. The lesson went in the log: curl the production address right after any project is created.

I also asked for less chatter. Leaders now write to me in four short parts: **Needs you** (numbered questions, each with a recommendation), **Done**, **Why** (only for choices I might disagree with), and **Next**. Commands and logs stay in the PRs. I run all three leaders on my Mac with Remote Control turned on, so I can answer them from my phone.

## Try it

It's a Claude Code plugin:

```bash
claude plugin marketplace add RubenSousaDinis/software-factory
claude plugin install software-factory@software-factory
```

In a repo, run `/factory-init`. It asks four questions (who merges, money, lessons, the one-line pitch), writes a `CLAUDE.md` with the company rules, sets up the product, marketing and company docs, and creates the GitHub labels. Then start a leader with `claude --agent software-factory:cpo` and pitch it your idea. It will brainstorm three to five options with you before anyone writes a line of code.

If I had to keep one piece of it, I'd keep the log. Every PR, rejection and dollar gets written down, so when something goes wrong you can find the brief that caused it and write a better one next time.
