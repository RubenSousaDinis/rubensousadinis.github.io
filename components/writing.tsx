import { formatDate, type PostMeta } from "@/lib/posts";

/** A list of posts, one row each: date and reading time, title, description. */
export function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <div className="posts">
      {posts.map((p) => (
        <a key={p.slug} href={`/blog/${p.slug}/`} className="post-row">
          <span className="post-row-meta">
            <time dateTime={p.date}>{formatDate(p.date)}</time> · {p.readingMinutes} min
            {p.draft ? " · draft" : ""}
          </span>
          <span className="post-row-title">{p.title}</span>
          <span className="post-row-desc">{p.description}</span>
        </a>
      ))}
    </div>
  );
}
