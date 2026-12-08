"use client";

import { useState, type FocusEvent } from "react";
import { Navbar as MTNavbar, Typography } from "@material-tailwind/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { LANGUAGE_STORAGE_KEY } from "@/lib/locale-redirect";

interface LanguageOption {
  language: string;
  code: Locale;
  flag: string;
}

const OPTIONS: readonly LanguageOption[] = [
  { language: "English", code: "en", flag: "au" },
  { language: "Arabic", code: "ar", flag: "ae" },
];

function rememberLanguage(language: string): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); the choice still applies to this visit.
  }
}

export function Navbar() {
  const locale = useLocale();
  const router = useRouter();
  const [isOptionsExpanded, setIsOptionsExpanded] = useState(false);

  const current = OPTIONS.find((option) => option.code === locale) ?? OPTIONS[0];

  // Close when focus leaves the whole picker (trigger + options), not just the trigger,
  // so keyboard users can Tab from the button into the options.
  const handlePickerBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsOptionsExpanded(false);
    }
  };

  const handleSelect = (option: LanguageOption) => {
    setIsOptionsExpanded(false);
    rememberLanguage(option.language);
    if (option.code !== locale) router.push(`/${option.code}/`);
  };

  return (
    <MTNavbar
      fullWidth
      shadow={false}
      blurred={false}
      color={"white"}
      className="fixed top-0 z-50 border-0"
    >
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center justify-start">
          <Image src="/favicon.ico" alt="OZQR logo" height={20} width={20} />
          <Typography
            as="a"
            href={`/${locale}/`}
            variant="h6"
            className="text-[var(--primary-color)] ms-2"
          >
            OZQR
          </Typography>
        </div>
        <div className="flex items-center justify-center bg-gray-100">
          <div className="relative text-xs sm:text-sm w-32 sm:w-44" onBlur={handlePickerBlur}>
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={isOptionsExpanded}
              aria-label={`Language: ${current.language}`}
              className=" justify-between w-full border border-[var(--primary-light-color)] text-white bg-[var(--primary-light-color)] hover:bg-[var(--primary-light-color)] focus:outline-none focus:ring-bg-[var(--primary-light-color sm:font-medium rounded-md sm:rounded-lg text-xs sm:text-sm px-2.5 sm:px-5 py-2 sm:py-2.5 text-center inline-flex items-center"
              onClick={() => setIsOptionsExpanded(!isOptionsExpanded)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setIsOptionsExpanded(false);
              }}
            >
              {current.language}
              <svg
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
                className={`h-4 w-4 transform transition-transform duration-200 ease-in-out ${isOptionsExpanded ? "rotate-180" : "rotate-0"}`}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div
              className={`transition-transform duration-500 ease-custom ${!isOptionsExpanded
                ? "-translate-y-1/2 scale-y-0 opacity-0 invisible"
                : "translate-y-0 scale-y-100 opacity-100"
                }`}
            >
              <ul
                aria-label="Select language"
                className="absolute left-0 right-0 mb-4 bg-white divide-y rounded-lg shadow-lg overflow-hidden max-h-64 overflow-y-auto"
              >
                {OPTIONS.map((option) => (
                  <li key={option.code}>
                    <button
                      type="button"
                      lang={option.code}
                      aria-current={option.code === locale ? "true" : undefined}
                      tabIndex={isOptionsExpanded ? 0 : -1}
                      className="w-full px-3 py-2 transition-colors duration-300 hover:bg-gray-200 focus:bg-gray-200 focus:outline-none flex items-center cursor-pointer"
                      style={{ color: "black" }}
                      // Keep focus on the trigger during a mouse click (Safari does not
                      // focus buttons on click, which would otherwise close the menu first).
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelect(option)}
                    >
                      <span className={`fi fis fi-${option.flag}`} aria-hidden="true" />
                      &nbsp;&nbsp;{option.language}
                      {option.code === locale && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          aria-hidden="true"
                          className="w-7 h-7 text-green-500 ms-auto"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </MTNavbar>
  );
}

export default Navbar;
