import { LINKS } from "@/lib/data";
import { Section } from "./section-mark";

export function SeeAlso() {
  return (
    <Section id="see-also" label="SEE ALSO" className="see-also">
      <div className="sect-body">
        <p className="see-also-lede">
          Let&apos;s talk. <em>Email is fastest.</em>
        </p>
        {LINKS.map((l) => (
          <a
            key={l.ref}
            href={l.url}
            target="_blank"
            rel="noopener"
            className="link-row"
          >
            <span className="link-ref">{l.ref}</span>
            <span className="link-handle">{l.handle}</span>
            <span className="link-arrow">→</span>
          </a>
        ))}
      </div>
    </Section>
  );
}
