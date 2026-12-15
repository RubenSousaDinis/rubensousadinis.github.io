import { HISTORY, type HistoryEntry } from "@/lib/data";
import { Section } from "./section-mark";

function Lanes({ h }: { h: HistoryEntry }) {
  return (
    <div className="lanes" aria-hidden>
      {h.mainTop && <div className="lane lane-main lane-top" />}
      {h.mainBottom && <div className="lane lane-main lane-bottom" />}
      {h.eduTop && <div className="lane lane-edu lane-top" />}
      {h.eduBottom && <div className="lane lane-edu lane-bottom" />}
      <div className={h.node === "main" ? "node-main" : "node-edu"} />
    </div>
  );
}

export function History() {
  return (
    <Section id="history" label="HISTORY">
      <div className="sect-body">
        <div className="prompt">$ git log --graph --all career</div>
        {HISTORY.map((h) => (
          <div key={`${h.org}-${h.dates}`} className="commit">
            <Lanes h={h} />
            <div className="commit-body">
              <div className="commit-dates">{h.dates}</div>
              <div className="commit-main">
                <div className="commit-title">
                  <span className="commit-role">{h.role}</span>
                  {h.ref && <span className="commit-ref">{h.ref}</span>}
                </div>
                <div className="commit-org">
                  {h.org} · {h.kind} · {h.len}
                </div>
                <p className="commit-desc">{h.desc}</p>
              </div>
            </div>
          </div>
        ))}
        <div className="legend">
          <span>
            <span className="legend-main" />
            main — work
          </span>
          <span>
            <span className="legend-edu" />
            edu — Instituto Superior Técnico
          </span>
        </div>
      </div>
    </Section>
  );
}
