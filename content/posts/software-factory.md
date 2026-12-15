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

They talk through GitHub instead. The CPO writes a PRD and an issue and labels it `ready-for-build`. The CTO cuts it into small PRs that each go through every layer, briefs an engineer per PR, reviews the PR and merges it, then labels the issue `needs-acceptance`. The CPO walks through the feature as a user would and either labels it `shipped` or sends it back with the criterion that failed. The CMO picks up from `shipped`. Labels and issues outlive any session, I can read them from my phone, and nobody has to remember anything.

The CPO and CMO weren't there at the start. I added them after the first eight PRs, once it was obvious that the CTO was making product calls and nobody owned the launch.

## Grilled before anything gets built

The most expensive mistake is building the wrong thing, so the CPO doesn't start with a PRD. It starts by grilling me: rounds of questions, each with its recommended answer, until nothing is silently assumed. On a test repo whose whole description was "a tiny command-line pomodoro timer in TypeScript", its first message was:

> - **Who it's for:** developers who live in the terminal and don't want a GUI app or a browser tab for focus timing. Yes?
> - **How they cope today:** phone timers, GUI apps, or `sleep 1500 && say done`. I'll check this in the evidence step. Yes?
> - **Smallest version:** `pomodoro start` runs 25 minutes, shows a countdown, then rings. Yes?
>
> Answer what you can; anything you skip, I'll take my recommendation.

Then it does the research, lays out three to five options (one of them is always to test the idea without building it), and recommends one. Options I reject go into `.out-of-scope/`, so nobody proposes them again without new evidence.

I didn't invent these working methods. They come from [Matt Pocock's skills](https://github.com/mattpocock/skills): grilling first, PRs that slice through every layer and fit in one fresh context, test-first engineers, and a two-axis code review. The factory owns the roles, the hand-offs, the evidence bar and the pushback. His skills decide how each role does its job. Some of them are deliberately gated so that only a human can start them, like `/triage` and `/retro`. Those stay gated, and the leaders ask me to run them when it's time.

## Two bars, on purpose

Agents write confident summaries whether or not the code works. So nothing merges on a claim, and there are two separate bars.

The CTO merges on evidence that **the code works**: the commands it re-ran and their output, a real run against real data, tests that fail when the code is broken on purpose. Two fresh sub-agents review each PR, one against the repo's standards and one against the spec, so the CTO reads two reports instead of the whole diff. The CPO accepts on evidence that **a user can do the job**: the flow from the PRD, walked through the real interface. For a web app that's a browser at phone and desktop widths.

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

The biggest change came later. The CTO I talk to no longer builds anything in our chat. When there's unblocked work, it starts `factory-run` in the background. That runs fresh, non-interactive sessions of the same CTO, one per batch. Each run takes the open PRs and the unblocked issues, briefs engineers in parallel, reviews, merges, updates the state file and exits. The next one starts with an empty context. Between runs, a plain `gh` check decides whether there's work, so checking costs no tokens. The runs stop when there's nothing left, at a usage limit, after two runs in a row without a merge, or after 20 runs.

It also means the work never waits for me. A question for me becomes a `ceo-decision` issue and the runs carry on with everything else. A watcher that also costs no tokens, `factory-watch`, wakes the chat CTO so it can tell me on my phone.

The CTO guards the budget, too. After a restart with four issues open, it refused to start the build runs again:

> **Claim:** they'd burn tokens with nothing to show. **Evidence:** the 4 open issues all wait on the embedding run (about 5 days left) or on your labels (*measured*: the issue bodies and the build log). **Confidence:** high. A new issue ready to build would change my mind. OK?

Since then, any wait like that becomes its own blocking issue, so the check for work agrees with the CTO.

## What stays with me

Agents never publish, post, create accounts, upgrade a plan or spend money. They escalate with a recommendation, and I decide.

During the deploy, the CTO created the Vercel project, and on the Hobby plan Vercel's default protection leaves the production domain public. The address answered 200 for about four minutes before it was locked down. That build had no secrets in it and its pages were `noindex`, so nothing leaked. The lesson went in the log: curl the production address right after any project is created.

I also asked for less chatter. Leaders now write to me in four short parts: **Needs you** (numbered questions, each with a recommendation), **Done**, **Why** (only for choices I might disagree with), and **Next**. Commands and logs stay in the PRs. A real one from the jobs-rag CTO:

> **Needs you:**
> 1. The example match anyone can see: about $0.08 a day and about 1 day to build. I recommend yes. Yes?
> 2. The deployment session. The real crawl must start by 2027-01-04. This week?
>
> **Done:** Merged the screen side of the cited sentence and CV/Job pairs. It passed review on the first try, and I checked the 360 px dark-mode screenshot myself. 4 feature PRs merged today, $0.37 of API spend.
>
> **Next:** With your yes on 1, I brief the example match.

`factory-up` opens all three leaders on my Mac with Remote Control turned on, so I answer them from my phone.

## Try it

It's a Claude Code plugin, and it uses Matt's skills, so install both:

```bash
claude plugin marketplace add mattpocock/skills
claude plugin install mattpocock-skills@mattpocock

claude plugin marketplace add RubenSousaDinis/software-factory
claude plugin install software-factory@software-factory
```

In a repo with a GitHub remote, run `/factory-init`. It asks five questions (the one-line pitch, who merges, money, the goal, lessons), writes a `CLAUDE.md` with the company rules, sets up the product, marketing and company docs, and creates the GitHub labels. Then run `factory-up`, or start just the CPO with `claude --agent software-factory:cpo`, and let it grill you. There's nothing to build until there's a first PRD.

When the factory gets in your way, run `/factory-feedback` with one line about what went wrong. It drafts an issue with the evidence, strips secrets and private project details, and files it on the plugin's repo only if you say yes.

If I had to keep one piece of it, I'd keep the log. Every PR, rejection and dollar gets written down, so when something goes wrong you can find the brief that caused it and write a better one next time.
