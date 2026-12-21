import { Bugs, Description, Synopsis } from "@/components/about";
import { SeeAlso } from "@/components/contact";
import { Frame } from "@/components/frame";
import { Activity } from "@/components/github";
import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { Section } from "@/components/section-mark";
import { History } from "@/components/timeline";
import { PostList } from "@/components/writing";
import { getListedPosts } from "@/lib/posts";

const LATEST = 3;

export default function Page() {
  const posts = getListedPosts();
  return (
    <Frame section="Software Engineer">
      <Hero />
      <Synopsis />
      <Description />
      <History />
      <Projects />
      {posts.length > 0 && (
        <Section id="writing" label="WRITING">
          <div className="sect-body">
            <div className="prompt">$ ls -t ~/writing | head -{LATEST}</div>
            <PostList posts={posts.slice(0, LATEST)} />
            {posts.length > LATEST && (
              <p className="posts-more">
                <a href="/blog/">All {posts.length} posts →</a>
              </p>
            )}
          </div>
        </Section>
      )}
      <Activity />
      <Bugs />
      <SeeAlso />
    </Frame>
  );
}
