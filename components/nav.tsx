import { EMAIL } from "@/lib/data";

// Absolute paths so the same nav works on the home page and on /blog.
const NAV_LINKS = [
  ["description", "/#description"],
  ["history", "/#history"],
  ["projects", "/#projects"],
  ["writing", "/blog/"],
  ["activity", "/#activity"],
  ["see also", "/#see-also"],
] as const;

export function Nav() {
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href="/" className="nav-name">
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
