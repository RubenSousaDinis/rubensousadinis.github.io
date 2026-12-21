import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

/** Posts are Markdown files in content/posts; the file name is the slug. */
export const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  draft: boolean;
  /** Built at its URL but kept off the index, the home page and the feed, and not indexed. */
  unlisted: boolean;
  readingMinutes: number;
}

export interface Post extends PostMeta {
  html: string;
}

const WORDS_PER_MINUTE = 230;

/** Parses one post file. Throws on missing front matter, so a bad post fails the build. */
export function parsePost(slug: string, source: string): { meta: PostMeta; body: string } {
  const { data, content } = matter(source);
  for (const key of ["title", "description", "date"] as const) {
    if (!data[key]) throw new Error(`content/posts/${slug}.md: front matter needs "${key}"`);
  }
  // YAML reads an unquoted 2026-12-15 as a Date; keep the calendar day either way.
  const date =
    data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`content/posts/${slug}.md: date must be YYYY-MM-DD, got "${date}"`);
  }
  const words = content.split(/\s+/).filter(Boolean).length;
  return {
    meta: {
      slug,
      title: String(data.title),
      description: String(data.description),
      date,
      draft: data.draft === true,
      unlisted: data.unlisted === true,
      readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    },
    body: content,
  };
}

/** Newest first. Drafts show in `next dev` and are left out of production builds. */
export function sortAndFilter(posts: PostMeta[], includeDrafts: boolean): PostMeta[] {
  return posts
    .filter((p) => includeDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

const includeDrafts = process.env.NODE_ENV !== "production";

function readSource(slug: string): string {
  return fs.readFileSync(path.join(POSTS_DIR, `${slug}.md`), "utf8");
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const metas = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      return parsePost(slug, readSource(slug)).meta;
    });
  return sortAndFilter(metas, includeDrafts);
}

/** What readers can find: the index, the home page and the feed. Unlisted posts are left out. */
export function getListedPosts(): PostMeta[] {
  return getAllPosts().filter((p) => !p.unlisted);
}

export async function renderMarkdown(markdown: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeStringify)
    .process(markdown);
  return String(file);
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!getAllPosts().some((p) => p.slug === slug)) return null;
  const { meta, body } = parsePost(slug, readSource(slug));
  return { ...meta, html: await renderMarkdown(body) };
}

/** "15 Dec 2026", fixed to UTC so the build machine's zone can't shift the day. */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
