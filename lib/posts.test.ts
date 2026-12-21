import { describe, expect, it } from "vitest";
import { formatDate, parsePost, renderMarkdown, sortAndFilter, type PostMeta } from "./posts";

const post = (front: string, body = "Hello world.") => `---\n${front}\n---\n${body}\n`;

describe("parsePost", () => {
  it("reads front matter and keeps an unquoted date as the same calendar day", () => {
    const { meta } = parsePost("a", post("title: A\ndescription: D\ndate: 2026-12-15"));
    expect(meta).toMatchObject({ slug: "a", title: "A", date: "2026-12-15", draft: false });
  });

  it("reads unlisted, false unless set to true", () => {
    const src = (extra: string) => `---\ntitle: T\ndescription: D\ndate: 2026-12-21\n${extra}---\nbody`;
    expect(parsePost("a", src("unlisted: true\n")).meta.unlisted).toBe(true);
    expect(parsePost("a", src("")).meta.unlisted).toBe(false);
  });

  it("fails loudly when a required field is missing", () => {
    expect(() => parsePost("a", post("title: A\ndate: 2026-12-15"))).toThrow(/description/);
  });

  it("rejects a date that isn't YYYY-MM-DD", () => {
    expect(() => parsePost("a", post('title: A\ndescription: D\ndate: "Dec 15"'))).toThrow(
      /YYYY-MM-DD/,
    );
  });

  it("estimates reading time, never below one minute", () => {
    const long = Array(460).fill("word").join(" ");
    expect(parsePost("a", post("title: A\ndescription: D\ndate: 2026-12-15", long)).meta.readingMinutes).toBe(2);
    expect(parsePost("b", post("title: B\ndescription: D\ndate: 2026-12-15")).meta.readingMinutes).toBe(1);
  });
});

describe("sortAndFilter", () => {
  const meta = (slug: string, date: string, draft = false): PostMeta => ({
    slug, title: slug, description: "", date, draft, unlisted: false, readingMinutes: 1,
  });
  const posts = [meta("old", "2026-01-01"), meta("draft", "2026-12-31", true), meta("new", "2026-12-15")];

  it("sorts newest first and drops drafts in production", () => {
    expect(sortAndFilter(posts, false).map((p) => p.slug)).toEqual(["new", "old"]);
  });

  it("keeps drafts when asked", () => {
    expect(sortAndFilter(posts, true).map((p) => p.slug)).toEqual(["draft", "new", "old"]);
  });
});

describe("renderMarkdown", () => {
  it("renders GFM, gives headings ids, and drops raw HTML", async () => {
    const html = await renderMarkdown("## Two bars\n\n- [x] done\n\n<script>alert(1)</script>");
    expect(html).toContain('<h2 id="two-bars">Two bars</h2>');
    expect(html).toContain('type="checkbox"');
    expect(html).not.toContain("<script>");
  });
});

describe("formatDate", () => {
  it("formats in UTC", () => {
    expect(formatDate("2026-12-15")).toBe("15 Dec 2026");
  });
});
