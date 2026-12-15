import { Fragment } from "react";
import { Section } from "./section-mark";

const FLAGS = [
  ["--based", "Lisbon, Portugal"],
  ["--stack", "TypeScript, Ruby, Solidity"],
  ["--writes", "rarely, carefully"],
  ["--online", "reluctantly"],
] as const;

export function Synopsis() {
  return (
    <Section label="SYNOPSIS" className="synopsis compact">
      <div className="sect-body">
        {/* biome-ignore format: whitespace inside <pre> is the layout */}
        <pre>
<b>dinis</b> [<b>--stack</b>=<u>typescript</u>|<u>ruby</u>|<u>solidity</u>]{"\n"}
{"      "}[<b>--layer</b>=<u>middle-of-the-stack</u>] [<b>--from</b>=<u>lisbon</u>]{"\n"}
{"      "}[<b>--side-projects</b>=<u>nights</u>,<u>weekends</u>]
        </pre>
      </div>
    </Section>
  );
}

export function Description() {
  return (
    <Section id="description" label="DESCRIPTION">
      <div className="sect-body prose">
        <p>
          I&apos;m a software engineer from Lisbon. I&apos;ve spent the last
          decade shipping products — from telco testing rigs to property
          software to onchain identity.
        </p>
        <p>
          My sweet spot is the middle of the stack: fast feedback loops,
          thoughtful APIs, tidy React on top. I care about{" "}
          <em>the small choices that compound</em> into something that feels
          good to use.
        </p>
        <dl className="flags">
          {FLAGS.map(([flag, value]) => (
            <Fragment key={flag}>
              <dt>{flag}</dt>
              <dd>{value}</dd>
            </Fragment>
          ))}
        </dl>
      </div>
    </Section>
  );
}

export function Bugs() {
  return (
    <Section label="BUGS" className="compact">
      <div className="sect-body prose">
        <p>
          Reads too much history. Starts weekend projects that{" "}
          <em>rarely make it to a README</em>. Known issue; no fix planned.
        </p>
      </div>
    </Section>
  );
}
