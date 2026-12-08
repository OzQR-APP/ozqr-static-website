import type { Metadata } from "next";
import { DEFAULT_LOCALE } from "@/i18n/routing";
import { buildRedirectScript } from "@/lib/locale-redirect";
import { buildMetadata } from "@/lib/seo";

// "/" has no content of its own: it forwards to /en/ or /ar/. The canonical
// points at /en/ so search engines index the localized page, not this stub.
export const metadata: Metadata = {
  ...buildMetadata({ pathname: `/${DEFAULT_LOCALE}/`, withLocaleAlternates: true }),
  robots: { index: false, follow: true },
};

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Static, constant script (see buildRedirectScript); no user input. */}
        <script dangerouslySetInnerHTML={{ __html: buildRedirectScript() }} />
        <noscript>
          <meta httpEquiv="refresh" content={`0; url=/${DEFAULT_LOCALE}/`} />
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
