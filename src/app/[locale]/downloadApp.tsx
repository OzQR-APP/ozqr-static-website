"use client";
import { StoreBadges } from "@/components/store-badges";
import { useTranslations } from "next-intl";

export function DownloadApp() {
  const t = useTranslations("downloadApp");
  return (
    <>
      <div
        className="download-banner h-96 text-white grid grid-cols-1 lg:grid-cols-2 bg-cover"
      >
        <div className="col-start-1 row-start-1 w-1/2 flex flex-col justify-center items-start bg-gradient-to-r rtl:bg-gradient-to-l from-black/80 via-transparent to-transparent w-full h-full px-8 lg:ps-20 ">
          <p className="mb-3 text-xs">{t("p1")}</p>
          <h2 className="text-4xl sm:text-5xl tracking-tight mb-4">
            {t("p1")} <br />
            {t("p2")}{" "}
          </h2>
          <div className="mt-8 w-full md:mt-0 md:w-auto">
            <StoreBadges namespace="downloadApp" className="flex gap-2" />
          </div>
        </div>
      </div>
    </>
  );
}

export default DownloadApp;
