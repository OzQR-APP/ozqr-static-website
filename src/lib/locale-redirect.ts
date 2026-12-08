import { DEFAULT_LOCALE, type Locale } from "@/i18n/routing";

/** Language label stored in localStorage by the navbar language picker. */
export const LANGUAGE_STORAGE_KEY = "selectedLanguage";

const LANGUAGE_LABEL_TO_LOCALE: Readonly<Record<string, Locale>> = {
  English: "en",
  Arabic: "ar",
};

/**
 * Picks the locale for the bare "/" URL. An explicit earlier choice in the
 * language picker wins; otherwise the browser's preferred languages decide.
 */
export function chooseLocale(
  savedLanguage: string | null,
  browserLanguages: readonly string[],
): Locale {
  const saved = savedLanguage ? LANGUAGE_LABEL_TO_LOCALE[savedLanguage] : undefined;
  if (saved) return saved;

  const prefersArabic = browserLanguages.some((lang) => lang.toLowerCase().startsWith("ar"));
  return prefersArabic ? "ar" : DEFAULT_LOCALE;
}

/**
 * Inline script for the static "/" page. It mirrors `chooseLocale` (covered by
 * tests that execute this string) and replaces the current history entry.
 * Built only from constants in this module, never from user input.
 */
export function buildRedirectScript(): string {
  const labels = JSON.stringify(LANGUAGE_LABEL_TO_LOCALE);
  const key = JSON.stringify(LANGUAGE_STORAGE_KEY);
  const fallback = JSON.stringify(DEFAULT_LOCALE);
  return [
    "(function(){",
    `var labels=${labels},saved=null,locale=${fallback};`,
    `try{saved=window.localStorage.getItem(${key});}catch(e){}`,
    "if(saved&&labels[saved]){locale=labels[saved];}",
    "else{var langs=navigator.languages||[navigator.language||''];",
    "for(var i=0;i<langs.length;i++){if(String(langs[i]).toLowerCase().indexOf('ar')===0){locale='ar';break;}}}",
    "window.location.replace('/'+locale+'/'+window.location.search+window.location.hash);",
    "})();",
  ].join("");
}
