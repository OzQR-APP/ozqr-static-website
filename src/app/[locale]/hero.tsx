"use client";
import Image from "next/image";
import { Typography } from "@material-tailwind/react";
import { StoreBadges } from "@/components/store-badges";

const HERO_IMAGE = { src: "/image/hero-iphones.webp", width: 618, height: 1280 };
import { useTranslations } from "next-intl";

function Hero() {
  const t = useTranslations("HomePage");
  return (
    <div className="relative w-full lg:pb-24 pb-2">
      <header className="grid !min-h-[39rem] px-8">
        <div className="container mx-auto mt-24 grid h-full w-full grid-cols-1 place-items-center lg:mt-16 lg:grid-cols-1">
          <Typography variant="h6" color="gray" className="font-bold">
            {t("mainTitle1")}
          </Typography>
          <Typography
            variant="h1"
            color="white"
            className="mb-4 text-center text-[var(--primary-color)] text-2xl md:text-4xl"
          >
            {t("mainTitle2")} <br />
            {t("mainTitle3")}
          </Typography>
          <StoreBadges namespace="HomePage" className="flex flex-col gap-2 md:mb-2 md:flex-row" />
          <div className="lg:mt-6 mt-0">
            <Image
              width={HERO_IMAGE.width}
              height={HERO_IMAGE.height}
              src={HERO_IMAGE.src}
              alt="OZQR app home screen showing card balance, Pay with QR and recent transactions"
              priority
              className="col-span-1 h-auto w-auto max-w-full max-h-[30rem] -z-10 -translate-y-32 sm:max-h-[32rem] md:max-h-[36rem] lg:my-0 lg:max-h-[40rem] lg:translate-y-0"
            />
          </div>
        </div>
      </header>
    </div>
  );
}
export default Hero;
