import type { Metadata } from "next";
import { Frame } from "@/components/frame";
import { Section } from "@/components/section-mark";
import { PostList } from "@/components/writing";
import { getListedPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Writing — Rúben Sousa Dinis",
  description: "Notes on building software, mostly with AI agents.",
  alternates: { types: { "application/rss+xml": "/blog/feed.xml" } },
};

export default function BlogIndex() {
  const posts = getListedPosts();
  return (
    <Frame section="Writing">
      <Section label="WRITING" className="hero blog-hero">
        <div className="hero-body">
          <h1 className="hero-title">
            Writing, <em>rarely and carefully.</em>
          </h1>
          <p className="hero-lede">
            Notes on building software, mostly with AI agents. Also as{" "}
            <a href="/blog/feed.xml">RSS</a>.
          </p>
        </div>
      </Section>
      <Section label="POSTS">
        <div className="sect-body">
          {posts.length > 0 ? <PostList posts={posts} /> : <p className="prompt">Nothing yet.</p>}
        </div>
      </Section>
    </Frame>
  );
}
