import { PROJECTS } from "@/lib/data";
import { Section } from "./section-mark";

export function Projects() {
  return (
    <Section id="projects" label="PROJECTS" className="projects">
      <div className="sect-body">
        <div className="prompt">$ ls -l ~/projects</div>
        {PROJECTS.map((p) => (
          <a
            key={p.name}
            href={p.url}
            target="_blank"
            rel="noopener"
            className="project"
          >
            <div className="project-top">
              <span className="project-name">
                {p.name} <span>↗</span>
              </span>
              <span className="project-meta">
                {p.status} · {p.year} · {p.role}
              </span>
            </div>
            <p className="project-desc">{p.desc}</p>
            <div className="project-stack">{p.stack.join(" · ")}</div>
          </a>
        ))}
      </div>
    </Section>
  );
}
