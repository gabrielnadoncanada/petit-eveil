/**
 * Proves the three message catalogues carry exactly the same keys.
 *
 * TypeScript already checks every `t("…")` call against the English catalogue
 * (see `i18n/types.d.ts`), so a key that does not exist cannot be used. What it
 * cannot see is a key that exists in English but was never translated: without
 * this check that page would ship a `⚠️ Namespace.key` string to a French or
 * Spanish visitor. Runs as part of `pnpm build`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MESSAGES_DIR = "messages";
const REFERENCE = "en";

/** Flattens `{a: {b: "x"}}` to `["a.b"]`, treating arrays as leaves. */
function leafKeys(value, prefix = "") {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    leafKeys(child, prefix ? `${prefix}.${key}` : key)
  );
}

function readCatalogue(locale) {
  const dir = join(MESSAGES_DIR, locale);
  const merged = {};

  for (const file of readdirSync(dir).filter((name) => name.endsWith(".json"))) {
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }

  return merged;
}

/**
 * ICU placeholders and tags, so `{amount}` cannot be dropped in translation.
 *
 * The name must be followed by `}` or `,` — otherwise the translated text
 * inside a plural branch (`{count, plural, one {# produit}}`) would be read as
 * a placeholder and every plural would look broken.
 */
function placeholders(text) {
  return [
    ...new Set([
      ...(text.match(/\{[a-zA-Z0-9_]+(?=[},])/g) ?? []).map((m) => m.slice(1)),
      ...(text.match(/<[a-zA-Z][a-zA-Z0-9]*>/g) ?? []),
    ]),
  ].sort();
}

function valueAt(source, path) {
  return path.split(".").reduce((node, key) => node?.[key], source);
}

const locales = readdirSync(MESSAGES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const reference = readCatalogue(REFERENCE);
const referenceKeys = leafKeys(reference).sort();
const problems = [];

for (const locale of locales) {
  if (locale === REFERENCE) continue;

  const catalogue = readCatalogue(locale);
  const keys = new Set(leafKeys(catalogue));

  for (const key of referenceKeys) {
    if (!keys.has(key)) {
      problems.push(`${locale}: missing  ${key}`);
      continue;
    }

    const source = valueAt(reference, key);
    const target = valueAt(catalogue, key);

    if (Array.isArray(source) !== Array.isArray(target)) {
      problems.push(`${locale}: shape    ${key} (array vs object)`);
      continue;
    }

    if (Array.isArray(source) && source.length !== target.length) {
      problems.push(
        `${locale}: length   ${key} (${target.length} vs ${source.length} in ${REFERENCE})`
      );
      continue;
    }

    if (typeof source === "string" && typeof target === "string") {
      const expected = placeholders(source).join(",");
      const actual = placeholders(target).join(",");

      if (expected !== actual) {
        problems.push(
          `${locale}: params   ${key} (expected ${expected || "none"}, found ${actual || "none"})`
        );
      }
    }
  }

  for (const key of keys) {
    if (!referenceKeys.includes(key)) {
      problems.push(`${locale}: orphan   ${key}`);
    }
  }
}

if (problems.length) {
  console.error(
    `\n${problems.length} message problem(s) against "${REFERENCE}":\n`
  );
  for (const problem of problems) console.error(`  ${problem}`);
  console.error("");
  process.exit(1);
}

console.log(
  `messages: ${referenceKeys.length} keys × ${locales.length} locales in sync`
);
