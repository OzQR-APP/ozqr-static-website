import type { Metadata } from "next";
import seoContent from "@content/seo.json";
import { SITE_URL } from "@/config/site";
import { LOCALES, type Locale } from "@/i18n/routing";

/** Site-wide SEO values, exported from the Strapi `seos` single type. */
export interface SeoContent {
  title: string;
  description: string;
  keywords: string;
}

export const SEO: Readonly<SeoContent> = Object.freeze({ ...(seoContent as SeoContent) });

interface PageMetadataInput {
  /** Path with leading and trailing slash, e.g. "/en/" or "/privacy-policy/". */
  pathname: string;
  /** Appended to the site title as "Site | Page". */
  pageTitle?: string;
  description?: string;
  locale?: Locale;
  /** Emit hreflang alternates for the localized home pages. */
  withLocaleAlternates?: boolean;
}

export function buildMetadata({
  pathname,
  pageTitle,
  description = SEO.description,
  locale = "en",
  withLocaleAlternates = false,
}: PageMetadataInput): Metadata {
  const title = pageTitle ? `${SEO.title} | ${pageTitle}` : SEO.title;
  const languages = withLocaleAlternates
    ? {
        ...Object.fromEntries(LOCALES.map((l) => [l, `/${l}/`])),
        "x-default": "/en/",
      }
    : undefined;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: SEO.keywords,
    alternates: { canonical: pathname, languages },
    openGraph: {
      type: "website",
      siteName: "OZQR",
      title,
      description,
      url: pathname,
      locale: locale === "ar" ? "ar_AE" : "en_AU",
    },
    twitter: { card: "summary", title, description },
    icons: { icon: "/icons/icon.png" },
  };
}
