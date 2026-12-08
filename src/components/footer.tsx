"use client";

import { Typography } from "@material-tailwind/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebook, faInstagram, faTwitter } from "@fortawesome/free-brands-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

interface SocialIcon {
  label: string;
  icon: IconDefinition;
}

// The original site showed these icons without links. They are decorative
// (not focusable) until real profile URLs exist.
const SOCIAL_ICONS: readonly SocialIcon[] = [
  { label: "Twitter", icon: faTwitter },
  { label: "Facebook", icon: faFacebook },
  { label: "Instagram", icon: faInstagram },
];

export function Footer() {
  const t = useTranslations("footer");
  const links = [
    { name: t("link1"), href: "/acceptable-user-policy/" },
    { name: t("link2"), href: "/privacy-policy/" },
    { name: t("link3"), href: "/user-agreement/" },
  ];

  return (
    <footer className="bg-[var(--primary-dark-color)] px-8 py-20">
      <div className="container mx-auto">
        <div className="flex flex-wrap justify-center gap-8 md:justify-between">
          <div className="text-start grid grid-cols-1 md:grid-cols-2 gap-24">
            <div>
              <Typography as="p" variant="h4" color="white" className="mb-4">
                OZQR
              </Typography>
              <Typography color="white" className="mb-12 text-sm font-normal opacity-75">
                {t("description")}
              </Typography>
              <div className="flex gap-1" aria-hidden="true">
                {SOCIAL_ICONS.map(({ label, icon }) => (
                  <span key={label} className="inline-flex h-10 w-10 items-center justify-center text-white">
                    <FontAwesomeIcon icon={icon} className="text-lg opacity-85" />
                  </span>
                ))}
              </div>
            </div>
            <ul className="flex flex-wrap flex-col items-start justify-center md:justify-start">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>
                    <Typography
                      as="span"
                      color="white"
                      className="py-1 text-md font-medium transition-colors px-3 opacity-75 cursor-pointer"
                    >
                      {link.name}
                    </Typography>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
