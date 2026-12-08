import { setRequestLocale } from "next-intl/server";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Hero from "./hero";
import DownloadApp from "./downloadApp";

interface HomePageProps {
  params: { locale: string };
}

export default function HomePage({ params: { locale } }: HomePageProps) {
  setRequestLocale(locale);
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <DownloadApp />
      </main>
      <Footer />
    </>
  );
}
