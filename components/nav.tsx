import { EMAIL } from "@/lib/data";

const NAV_LINKS = [
  ["description", "#description"],
  ["history", "#history"],
  ["projects", "#projects"],
  ["activity", "#activity"],
  ["see also", "#see-also"],
] as const;

export function Nav() {
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href="#top" className="nav-name">
          Rúben Dinis
        </a>
        <div className="nav-links">
          {NAV_LINKS.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </div>
        <a href={`mailto:${EMAIL}`} className="nav-email">
          email →
        </a>
      </div>
    </nav>
  );
}
