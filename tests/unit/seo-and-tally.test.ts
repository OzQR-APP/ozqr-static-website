import { describe, expect, it } from "vitest";
import { buildMetadata, SEO } from "@/lib/seo";
import { tallyEmbedUrl } from "@/lib/tally";

describe("SEO content", () => {
  it("carries the values exported from Strapi", () => {
    expect(SEO.title).toBe("OZQR PAYMENTS WEBSITE");
    expect(SEO.description).not.toBe("");
    expect(SEO.keywords).toContain("QR");
  });
});

describe("buildMetadata", () => {
  it("uses the site title on its own for home pages", () => {
    const meta = buildMetadata({ pathname: "/en/" });
    expect(meta.title).toBe(SEO.title);
    expect(meta.description).toBe(SEO.description);
    expect(meta.alternates?.canonical).toBe("/en/");
    expect(meta.alternates?.languages).toBeUndefined();
    expect(meta.metadataBase?.toString()).toBe("https://ozqr.au/");
  });

  it("appends the page title and emits hreflang alternates when asked", () => {
    const meta = buildMetadata({
      pathname: "/ar/",
      pageTitle: "Privacy",
      locale: "ar",
      withLocaleAlternates: true,
    });
    expect(meta.title).toBe(`${SEO.title} | Privacy`);
    expect(meta.alternates?.languages).toEqual({ en: "/en/", ar: "/ar/", "x-default": "/en/" });
    expect(meta.openGraph).toMatchObject({ locale: "ar_AE", url: "/ar/" });
  });
});

describe("tallyEmbedUrl", () => {
  it("builds an embed URL for a valid form id", () => {
    expect(tallyEmbedUrl("wMqzXk")).toBe(
      "https://tally.so/embed/wMqzXk?alignLeft=1&hideTitle=1&transparentBackground=1",
    );
  });

  it("returns null when not configured", () => {
    expect(tallyEmbedUrl("")).toBeNull();
    expect(tallyEmbedUrl(undefined)).toBeNull();
    expect(tallyEmbedUrl(null)).toBeNull();
  });

  it("rejects values that could inject another URL", () => {
    expect(tallyEmbedUrl("abc/../../evil")).toBeNull();
    expect(tallyEmbedUrl("https://evil.example")).toBeNull();
    expect(tallyEmbedUrl("x".repeat(50))).toBeNull();
  });
});
