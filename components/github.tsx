import { getGithubData } from "@/lib/github";
import { RecentRepos } from "./recent-repos";
import { Section } from "./section-mark";

// Four shades, darkest first; the last is an empty box.
const SHADES = ["var(--ink)", "var(--ink-3)", "var(--tan)", "var(--paper)"];

const WORDS =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const TENS = "  twenty thirty forty fifty sixty seventy eighty ninety".split(
  " ",
);

/** Spell out numbers under 100, for the start of a sentence. */
function spell(n: number): string {
  let w: string;
  if (n < 20) w = WORDS[n];
  else if (n < 100)
    w = TENS[Math.floor(n / 10)] + (n % 10 ? `-${WORDS[n % 10]}` : "");
  else return n.toLocaleString("en-US");
  return w[0].toUpperCase() + w.slice(1);
}

function plural(n: number, word: string): string {
  return `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;
}

export async function Activity() {
  const g = await getGithubData();
  const { contributions, repos, stars, followers } = g.totals;
  const { current, longest } = g.streak;

  return (
    <Section id="activity" label="ACTIVITY">
      <div className="sect-body">
        <div className="prompt">$ gh api users/{g.handle}</div>
        <p className="activity-lede">
          {plural(contributions, "commit")} this year.{" "}
          {current > 0 ? (
            <>
              Currently on a <em>{current}-day streak</em>; the longest ran{" "}
              {longest}.
            </>
          ) : (
            <>The longest streak ran {longest} days.</>
          )}{" "}
          {spell(repos)} public repo{repos === 1 ? "" : "s"},{" "}
          {plural(stars, "star")}, {plural(followers, "follower")}.
        </p>

        {g.languageMix.length > 0 && (
          <>
            <div className="langbar">
              {g.languageMix.map((l, i) => (
                <span
                  key={l.lang}
                  style={{ width: `${l.pct}%`, background: SHADES[i] }}
                />
              ))}
            </div>
            <div className="langs">
              {g.languageMix.map((l, i) => (
                <span key={l.lang}>
                  <span style={{ color: i === 3 ? undefined : SHADES[i] }}>
                    {i === 3 ? "□" : "■"}
                  </span>{" "}
                  {l.lang} {l.pct}%
                </span>
              ))}
            </div>
          </>
        )}

        <div className="repos-head">
          <span>RECENTLY PUSHED</span>
          <a href={g.url} target="_blank" rel="noopener">
            @{g.handle} ↗
          </a>
        </div>
        <RecentRepos handle={g.handle} initial={g.recentRepos} />
      </div>
    </Section>
  );
}
