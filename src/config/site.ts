/**
 * Public, non-secret site configuration. Everything here ends up in the
 * shipped HTML/JS, so never put credentials in this file.
 */
export const SITE_URL = "https://ozqr.au";

export const APP_STORE_URL = "https://apps.apple.com/us/app/ozqr/id6503078632";
export const GOOGLE_PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.ai360.qrapp";

/**
 * Tally.so form used by /account-deletion. The form ID is public (it appears
 * in the form's share URL), so it is safe to commit. Override at build time
 * with NEXT_PUBLIC_TALLY_ACCOUNT_DELETION_FORM_ID if needed.
 */
export const TALLY_ACCOUNT_DELETION_FORM_ID =
  process.env.NEXT_PUBLIC_TALLY_ACCOUNT_DELETION_FORM_ID ?? "";
