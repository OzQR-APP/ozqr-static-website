import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { buildRedirectScript, chooseLocale, LANGUAGE_STORAGE_KEY } from "@/lib/locale-redirect";
import { isLocale, textDirection } from "@/i18n/routing";

interface FakeBrowser {
  saved?: string | null;
  languages?: string[];
  storageThrows?: boolean;
  search?: string;
  hash?: string;
}

/** Executes the inline redirect script against a fake window and returns the URL it navigates to. */
function runRedirectScript({ saved = null, languages = [], storageThrows = false, search = "", hash = "" }: FakeBrowser): string {
  let target = "";
  const window = {
    localStorage: {
      getItem: (key: string) => {
        if (storageThrows) throw new Error("blocked");
        return key === LANGUAGE_STORAGE_KEY ? saved : null;
      },
    },
    location: { search, hash, replace: (url: string) => { target = url; } },
  };
  const navigator = { languages, language: languages[0] };
  vm.runInNewContext(buildRedirectScript(), { window, navigator });
  return target;
}

describe("chooseLocale", () => {
  it("uses the language saved by the picker over the browser language", () => {
    expect(chooseLocale("Arabic", ["en-AU"])).toBe("ar");
    expect(chooseLocale("English", ["ar-SA"])).toBe("en");
  });

  it("falls back to the browser language when nothing valid is saved", () => {
    expect(chooseLocale(null, ["ar-AE", "en"])).toBe("ar");
    expect(chooseLocale("Klingon", ["fr-FR", "AR"])).toBe("ar");
  });

  it("defaults to English", () => {
    expect(chooseLocale(null, [])).toBe("en");
    expect(chooseLocale(null, ["fr-FR", "en-GB"])).toBe("en");
  });
});

describe("buildRedirectScript", () => {
  it("behaves like chooseLocale for every case", () => {
    const cases: Array<[string | null, string[]]> = [
      ["Arabic", ["en-AU"]],
      ["English", ["ar-SA"]],
      [null, ["ar-AE"]],
      [null, ["fr-FR", "AR"]],
      ["Klingon", []],
      [null, []],
    ];
    for (const [saved, languages] of cases) {
      expect(runRedirectScript({ saved, languages })).toBe(`/${chooseLocale(saved, languages)}/`);
    }
  });

  it("still redirects when localStorage is blocked", () => {
    expect(runRedirectScript({ storageThrows: true, languages: ["ar"] })).toBe("/ar/");
  });

  it("preserves query string and hash", () => {
    expect(runRedirectScript({ search: "?utm=x", hash: "#top" })).toBe("/en/?utm=x#top");
  });

  it("contains no HTML-breaking sequences", () => {
    expect(buildRedirectScript()).not.toMatch(/<\/script/i);
  });
});

describe("routing helpers", () => {
  it("recognises only published locales", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("ar")).toBe(true);
    expect(isLocale("en-AU")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("uses right-to-left for Arabic only", () => {
    expect(textDirection("ar")).toBe("rtl");
    expect(textDirection("en")).toBe("ltr");
  });
});
