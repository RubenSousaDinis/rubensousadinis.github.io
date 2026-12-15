import { Bugs, Description, Synopsis } from "@/components/about";
import { SeeAlso } from "@/components/contact";
import { Activity } from "@/components/github";
import { Hero } from "@/components/hero";
import { Nav } from "@/components/nav";
import { Projects } from "@/components/projects";
import { History } from "@/components/timeline";

export default function Page() {
  return (
    <>
      <Nav />
      <main id="top" className="page">
        <div className="masthead">
          <span>Rúben Sousa Dinis</span>
          <span>Software Engineer</span>
          <span>Lisbon, {new Date().getFullYear()}</span>
        </div>
        <div className="double-rule" />
        <Hero />
        <Synopsis />
        <Description />
        <History />
        <Projects />
        <Activity />
        <Bugs />
        <SeeAlso />
        <div className="double-rule" />
        <div role="contentinfo" className="colophon">
          <span>Hand-built in Lisbon</span>
          <span>rubensousadinis.github.io</span>
        </div>
      </main>
    </>
  );
}
