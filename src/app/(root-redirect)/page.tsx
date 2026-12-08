import { DEFAULT_LOCALE } from "@/i18n/routing";

export default function RootRedirectPage() {
  return (
    <p style={{ fontFamily: "sans-serif", padding: "2rem" }}>
      Redirecting to <a href={`/${DEFAULT_LOCALE}/`}>ozqr.au/{DEFAULT_LOCALE}/</a>…
    </p>
  );
}
