/** Tally form IDs are short alphanumeric strings, e.g. "wMqzXk". */
const TALLY_FORM_ID = /^[A-Za-z0-9]{3,20}$/;

/**
 * Returns the Tally embed URL for a form ID, or null when the ID is missing or
 * malformed (so a bad build-time value can never inject an arbitrary URL).
 */
export function tallyEmbedUrl(formId: string | undefined | null): string | null {
  const id = (formId ?? "").trim();
  if (!TALLY_FORM_ID.test(id)) return null;
  const params = new URLSearchParams({ alignLeft: "1", hideTitle: "1", transparentBackground: "1" });
  return `https://tally.so/embed/${id}?${params.toString()}`;
}
