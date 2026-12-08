import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  buildRedirectPage,
  buildRobots,
  buildSitemap,
  legacyLocaleTarget,
  run,
} from "../../scripts/postbuild.mjs";

const tmpDirs = [];
function fakeExport({ withIndex = true, extraDirs = [] } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "out-"));
  tmpDirs.push(dir);
  if (withIndex) fs.writeFileSync(path.join(dir, "index.html"), "<html></html>");
  extraDirs.forEach((d) => fs.mkdirSync(path.join(dir, d)));
  return dir;
}
afterAll(() => tmpDirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

describe("legacyLocaleTarget", () => {
  it("maps regional Arabic and English locales", () => {
    expect(legacyLocaleTarget("ar-SA")).toBe("ar");
    expect(legacyLocaleTarget("en-AU")).toBe("en");
    expect(legacyLocaleTarget("en-US")).toBe("en");
  });
});

describe("buildSitemap", () => {
  it("lists both home pages and every legal document", () => {
    const xml = buildSitemap({
      buildDate: "2026-12-08",
      legalDocs: [{ path: "privacy-policy", updatedAt: "2025-03-27" }],
    });
    expect(xml).toContain("<loc>https://ozqr.au/en/</loc>");
    expect(xml).toContain("<loc>https://ozqr.au/ar/</loc>");
    expect(xml).toContain("<loc>https://ozqr.au/privacy-policy/</loc>");
    expect(xml).toContain("<lastmod>2025-03-27</lastmod>");
    expect(xml.match(/<url>/g)).toHaveLength(3);
  });

  it("escapes XML special characters", () => {
    const xml = buildSitemap({ buildDate: "d", legalDocs: [{ path: "a&b", updatedAt: "<x>" }] });
    expect(xml).toContain("a&amp;b");
    expect(xml).toContain("&lt;x&gt;");
  });
});

describe("buildRobots", () => {
  it("allows crawling and points at the sitemap", () => {
    expect(buildRobots()).toBe("User-agent: *\nAllow: /\n\nSitemap: https://ozqr.au/sitemap.xml\n");
  });
});

describe("buildRedirectPage", () => {
  it("redirects, sets canonical and is not indexed", () => {
    const html = buildRedirectPage("/en/");
    expect(html).toContain('<link rel="canonical" href="https://ozqr.au/en/">');
    expect(html).toContain('content="0; url=/en/"');
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).toContain('window.location.replace("/en/"+window.location.hash)');
  });
});

describe("run", () => {
  it("writes sitemap, robots, CNAME, .nojekyll and legacy redirects", () => {
    const out = fakeExport();
    run(out);
    for (const file of ["sitemap.xml", "robots.txt", "CNAME", ".nojekyll", "en-AU/index.html", "ar-SA/index.html"]) {
      expect(fs.existsSync(path.join(out, file)), file).toBe(true);
    }
    expect(fs.readFileSync(path.join(out, "CNAME"), "utf8")).toBe("ozqr.au\n");
    expect(fs.readFileSync(path.join(out, "ar-SA/index.html"), "utf8")).toContain("url=/ar/");
  });

  it("refuses to run without a static export", () => {
    expect(() => run(fakeExport({ withIndex: false }))).toThrow(/No static export/);
  });

  it("never overwrites a real route with a redirect stub", () => {
    expect(() => run(fakeExport({ extraDirs: ["en-AU"] }))).toThrow(/Refusing to overwrite/);
  });
});
