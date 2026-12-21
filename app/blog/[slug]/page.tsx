import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Frame } from "@/components/frame";
import { formatDate, getAllPosts, getPost } from "@/lib/posts";

type Params = { params: Promise<{ slug: string }> };

// Static export: every post is a page at build time, and nothing else is.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} — Rúben Sousa Dinis`,
    description: post.description,
    // Unlisted: reachable by its link only, so keep it out of search results too.
    ...(post.unlisted ? { robots: { index: false, follow: false } } : {}),
    alternates: { types: { "application/rss+xml": "/blog/feed.xml" } },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
    },
  };
}

export default async function PostPage({ params }: Params) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <Frame section="Writing">
      <article className="post">
        <header className="post-head">
          <p className="prompt">
            <a href="/blog/">← writing</a>
          </p>
          <h1 className="post-title">{post.title}</h1>
          <p className="post-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min
            read{post.draft ? " · draft" : ""}
          </p>
        </header>
        {/* Our own Markdown, rendered at build time; raw HTML in it is dropped. */}
        <div className="post-body" dangerouslySetInnerHTML={{ __html: post.html }} />
        <footer className="post-foot">
          <a href="/blog/">← All writing</a>
          <a href="/blog/feed.xml">RSS</a>
        </footer>
      </article>
    </Frame>
  );
}
