/**
 * Proves that a blog article exists in every language, or in none.
 *
 * A half-translated blog is worse than an empty one: a French body under an
 * English heading tells a visitor the site does not really speak their
 * language. Articles are matched on their `translationKey`, because the slug —
 * and therefore the URL — is translated too.
 */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const BLOG_DIR = join("content", "blog");

const locales = readdirSync(BLOG_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

if (!locales.length) {
  console.error(`No locale folder under ${BLOG_DIR}`);
  process.exit(1);
}

/** `translationKey` and `draft` out of the YAML front matter. */
function frontMatter(path) {
  const source = readFileSync(path, "utf8");
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);

  if (!match) return {};

  const block = match[1];

  return {
    translationKey: block.match(/^translationKey:\s*(.+)$/m)?.[1]?.trim(),
    draft: /^draft:\s*true\s*$/m.test(block),
  };
}

const byKey = new Map();
const problems = [];

for (const locale of locales) {
  const dir = join(BLOG_DIR, locale);
  if (!existsSync(dir)) continue;

  for (const file of readdirSync(dir).filter((name) => name.endsWith(".mdx"))) {
    const { translationKey, draft } = frontMatter(join(dir, file));

    if (!translationKey) {
      problems.push(`${locale}/${file}: missing translationKey`);
      continue;
    }

    if (draft) continue;

    if (!byKey.has(translationKey)) byKey.set(translationKey, new Map());
    byKey.get(translationKey).set(locale, file);
  }
}

for (const [key, found] of byKey) {
  const missing = locales.filter((locale) => !found.has(locale));

  if (missing.length) {
    problems.push(
      `"${key}" is published in ${[...found.keys()].join(", ")} but missing in ${missing.join(", ")}`
    );
  }
}

if (problems.length) {
  console.error(`\n${problems.length} article problem(s):\n`);
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(
    "\nEither translate the article or mark it `draft: true` until it is ready.\n"
  );
  process.exit(1);
}

console.log(`articles: ${byKey.size} × ${locales.length} locales in sync`);
