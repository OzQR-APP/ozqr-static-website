import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { findLegalDocMeta, LEGAL_DOCS, loadLegalDoc, renderMarkdown } from "@/lib/legal-docs";

const EXPECTED_PATHS = ["acceptable-user-policy", "privacy-policy", "user-agreement"];
const tmpDirs: string[] = [];

function tempLegalDir(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "legal-"));
  tmpDirs.push(dir);
  for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), body);
  return dir;
}

afterAll(() => tmpDirs.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));

describe("legal document index", () => {
  it("lists exactly the pages the footer links to", () => {
    expect(LEGAL_DOCS.map((d) => d.path).sort()).toEqual(EXPECTED_PATHS);
  });

  it("has a title and ISO date for every document", () => {
    for (const doc of LEGAL_DOCS) {
      expect(doc.title.trim()).not.toBe("");
      expect(doc.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("is frozen so callers cannot mutate shared metadata", () => {
    expect(Object.isFrozen(LEGAL_DOCS)).toBe(true);
    expect(Object.isFrozen(LEGAL_DOCS[0])).toBe(true);
  });

  it("throws a helpful error for unknown documents", () => {
    expect(() => findLegalDocMeta("cookie-policy")).toThrow(/Unknown legal document/);
  });
});

describe("loadLegalDoc", () => {
  it.each(EXPECTED_PATHS)("renders the committed %s markdown to HTML", (docPath) => {
    const doc = loadLegalDoc(docPath);
    expect(doc.html.length).toBeGreaterThan(1000);
    expect(doc.html).toContain("<p>");
    expect(doc.html).not.toContain("**");
  });

  it("rejects path traversal", () => {
    expect(() => loadLegalDoc("../package")).toThrow(/Invalid legal document path/);
  });

  it("fails loudly when the markdown file is missing", () => {
    const dir = tempLegalDir({});
    expect(() => loadLegalDoc("privacy-policy", dir)).toThrow(/Cannot read legal document/);
  });

  it("fails loudly when the markdown file is empty", () => {
    const dir = tempLegalDir({ "privacy-policy.md": "  \n" });
    expect(() => loadLegalDoc("privacy-policy", dir)).toThrow(/is empty/);
  });
});

describe("renderMarkdown", () => {
  it("renders bold, lists and email autolinks", () => {
    const html = renderMarkdown("**Bold**\n\n- one\n- two\n\n<complaints@ozqr.au>");
    expect(html).toContain("<strong>Bold</strong>");
    expect(html).toContain("<li>one</li>");
    expect(html).toContain('href="mailto:complaints@ozqr.au"');
  });
});
