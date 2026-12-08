import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import legalIndex from "@content/legal/index.json";

/** Metadata for one legal document, exported from the Strapi `legal_docs` table. */
export interface LegalDocMeta {
  /** URL path segment, e.g. "privacy-policy". */
  path: string;
  /** Original Strapi slug, kept for traceability. */
  strapiSlug: string;
  title: string;
  /** ISO date (YYYY-MM-DD) of the last CMS update. */
  updatedAt: string;
}

export interface LegalDoc extends LegalDocMeta {
  html: string;
}

const LEGAL_DIR = path.join(process.cwd(), "content", "legal");
const SAFE_PATH = /^[a-z0-9-]+$/;

export const LEGAL_DOCS: readonly LegalDocMeta[] = Object.freeze(
  (legalIndex as LegalDocMeta[]).map((doc) => Object.freeze({ ...doc })),
);

export function findLegalDocMeta(docPath: string): LegalDocMeta {
  const meta = LEGAL_DOCS.find((doc) => doc.path === docPath);
  if (!meta) {
    throw new Error(`Unknown legal document "${docPath}". Add it to content/legal/index.json.`);
  }
  return meta;
}

/** Renders a markdown string to HTML. Content is first-party and rendered at build time. */
export function renderMarkdown(markdown: string): string {
  return marked.parse(markdown, { async: false, gfm: true }) as string;
}

/** Loads and renders a legal document at build time. Throws if it is missing or empty. */
export function loadLegalDoc(docPath: string, baseDir: string = LEGAL_DIR): LegalDoc {
  if (!SAFE_PATH.test(docPath)) {
    throw new Error(`Invalid legal document path "${docPath}".`);
  }
  const meta = findLegalDocMeta(docPath);
  const file = path.join(baseDir, `${meta.path}.md`);

  let markdown: string;
  try {
    markdown = fs.readFileSync(file, "utf8");
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Cannot read legal document ${file}: ${reason}`);
  }
  if (!markdown.trim()) {
    throw new Error(`Legal document ${file} is empty.`);
  }

  return { ...meta, html: renderMarkdown(markdown) };
}
