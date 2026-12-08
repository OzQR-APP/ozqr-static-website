#!/usr/bin/env node
/**
 * Runs after `next build` (static export into ./out) and adds the files a
 * GitHub Pages deployment needs that Next.js does not generate:
 *   - sitemap.xml and robots.txt
 *   - CNAME (custom domain) and .nojekyll (serve _next/ as-is)
 *   - redirect stubs for the old site's regional locale URLs (/en-AU/ -> /en/)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITE_URL = "https://ozqr.au";
export const CUSTOM_DOMAIN = "ozqr.au";
export const PUBLISHED_LOCALES = ["en", "ar"];

const escapeXml = (value) =>
  String(value).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);

const escapeHtmlAttr = (value) => String(value).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]);

/** Maps an old regional locale ("en-AU", "ar-SA") to a published locale. */
export function legacyLocaleTarget(legacyLocale) {
  return String(legacyLocale).toLowerCase().startsWith("ar") ? "ar" : "en";
}

/**
 * @param {{ legalDocs: Array<{ path: string, updatedAt: string }>, buildDate: string }} input
 * @returns {string} sitemap XML
 */
export function buildSitemap({ legalDocs, buildDate }) {
  const entries = [
    ...PUBLISHED_LOCALES.map((locale) => ({ loc: `${SITE_URL}/${locale}/`, lastmod: buildDate, priority: "1.00" })),
    ...legalDocs.map((doc) => ({ loc: `${SITE_URL}/${doc.path}/`, lastmod: doc.updatedAt, priority: "0.80" })),
  ];
  const urls = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${escapeXml(e.lastmod)}</lastmod>\n    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildRobots() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

/** Minimal HTML page that permanently forwards an old URL and tells crawlers where the content lives. */
export function buildRedirectPage(targetPath) {
  const url = escapeHtmlAttr(`${SITE_URL}${targetPath}`);
  const target = escapeHtmlAttr(targetPath);
  return [
    "<!DOCTYPE html>",
    '<html lang="en"><head><meta charset="utf-8">',
    "<title>Redirecting…</title>",
    `<link rel="canonical" href="${url}">`,
    '<meta name="robots" content="noindex">',
    `<meta http-equiv="refresh" content="0; url=${target}">`,
    `<script>window.location.replace(${JSON.stringify(targetPath)}+window.location.hash);</script>`,
    `</head><body><p>This page has moved to <a href="${target}">${url}</a>.</p></body></html>`,
    "",
  ].join("\n");
}

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), "utf8"));
}

function writeFile(outDir, relativePath, contents) {
  const file = path.join(outDir, relativePath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

export function run(outDir = path.join(ROOT, "out")) {
  if (!fs.existsSync(path.join(outDir, "index.html"))) {
    throw new Error(`No static export found at ${outDir}. Run "next build" first.`);
  }
  const legalDocs = readJson("content/legal/index.json");
  const legacyLocales = readJson("scripts/legacy-locales.json");
  const buildDate = new Date().toISOString().slice(0, 10);

  writeFile(outDir, "sitemap.xml", buildSitemap({ legalDocs, buildDate }));
  writeFile(outDir, "robots.txt", buildRobots());
  writeFile(outDir, "CNAME", `${CUSTOM_DOMAIN}\n`);
  writeFile(outDir, ".nojekyll", "");

  let stubs = 0;
  for (const legacy of legacyLocales) {
    if (PUBLISHED_LOCALES.includes(legacy)) continue;
    if (fs.existsSync(path.join(outDir, legacy))) {
      throw new Error(`Refusing to overwrite existing route /${legacy}/ with a redirect stub.`);
    }
    writeFile(outDir, `${legacy}/index.html`, buildRedirectPage(`/${legacyLocaleTarget(legacy)}/`));
    stubs += 1;
  }
  process.stdout.write(`postbuild: sitemap (${2 + legalDocs.length} URLs), robots, CNAME, ${stubs} legacy locale redirects\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    run();
  } catch (error) {
    process.stderr.write(`postbuild failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
