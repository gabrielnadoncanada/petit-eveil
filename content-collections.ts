import { defineCollection, defineConfig } from "@content-collections/core";
import { compileMDX } from "@content-collections/mdx";
import { z } from "zod";

/** Rough reading time in minutes, from the raw MDX source. */
function readingMinutes(source: string, wordsPerMinute = 200) {
  const words = source
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(words / wordsPerMinute));
}

const articles = defineCollection({
  name: "articles",
  // One folder per language: `content/blog/<locale>/<slug>.mdx`.
  directory: "content/blog",
  include: "**/*.mdx",
  schema: z.object({
    content: z.string(),
    title: z.string(),
    excerpt: z.string(),
    // Frontmatter dates are parsed as `Date` by the YAML loader, so both shapes
    // are accepted and normalised to an ISO string in the transform.
    publishedAt: z.union([z.string(), z.date()]),
    author: z.string(),
    image: z.string(),
    imageAlt: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    /**
     * Ties the language versions of one article together. Slugs are
     * translated — `/fr/blog/la-rotation-des-jouets` and
     * `/blog/rotating-toys` are the same article — so `hreflang` and the
     * language switcher need a stable identifier that the URL cannot provide.
     */
    translationKey: z.string(),
  }),
  transform: async (document, context) => {
    const mdx = await compileMDX(context, document);

    // `_meta.path` is `<locale>/<slug>` — with a backslash on Windows.
    const [locale, ...rest] = document._meta.path.split(/[\\/]/);
    const slug = rest.join("/");

    if (!locale || !slug) {
      throw new Error(
        `Article "${document._meta.filePath}" must live in content/blog/<locale>/<slug>.mdx`
      );
    }

    return {
      ...document,
      mdx,
      locale,
      publishedAt: new Date(document.publishedAt).toISOString(),
      // File name is the source of truth for the URL, so a renamed title never
      // breaks an existing link.
      handle: slug,
      readingMinutes: readingMinutes(document.content),
    };
  },
});

export default defineConfig({
  content: [articles],
});
