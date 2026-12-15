import { Nav } from "./nav";

/** The page frame every route shares: nav, masthead, double rules, colophon. */
export function Frame({
  section,
  children,
}: {
  section: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Nav />
      <main id="top" className="page">
        <div className="masthead">
          <span>Rúben Sousa Dinis</span>
          <span>{section}</span>
          <span>Lisbon, {new Date().getFullYear()}</span>
        </div>
        <div className="double-rule" />
        {children}
        <div className="double-rule" />
        <div role="contentinfo" className="colophon">
          <span>Hand-built in Lisbon</span>
          <span>rubensousadinis.github.io</span>
        </div>
      </main>
    </>
  );
}
