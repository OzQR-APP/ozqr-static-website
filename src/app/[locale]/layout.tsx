import "./globals.css";
import "./general.css";
import "./flags.css";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { config as fontAwesomeConfig } from "@fortawesome/fontawesome-svg-core";
import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Layout } from "@/components/layout";
import { LOCALES, isLocale, textDirection } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";

// CSS is imported above, so stop Font Awesome injecting a <style> tag at runtime.
fontAwesomeConfig.autoAddCss = false;

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  display: "swap",
});

interface LocaleParams {
  params: { locale: string };
}

export const dynamicParams = false;

export function generateStaticParams(): Array<{ locale: string }> {
  return LOCALES.map((locale) => ({ locale }));
}

export function generateMetadata({ params: { locale } }: LocaleParams): Metadata {
  if (!isLocale(locale)) return {};
  return buildMetadata({ pathname: `/${locale}/`, locale, withLocaleAlternates: true });
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: LocaleParams & { children: React.ReactNode }) {
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} dir={textDirection(locale)}>
      <body className={roboto.className}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Layout>{children}</Layout>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
