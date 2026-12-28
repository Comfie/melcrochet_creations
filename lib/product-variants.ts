/** Parses the comma-separated `colours`/`sizes` text columns into a list. */
export function parseVariantList(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return [
    ...new Set(
      raw
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  ];
}

/**
 * Colour name → approximate CSS colour or split swatch for swatch rendering. Names not in the map render as
 * labelled chips with no swatch, so new admin-entered colours never break
 * the page. Extend as Mel's palette grows.
 */
export const COLOUR_SWATCH: Record<string, string> = {
  orange: "#D86B28",
  nude: "#D6AE93",
  beige: "#D5C3A5",
  pink: "#EA95AB",
  green: "#43845C",
  blush: "#E9BDBF",
  lemon: "#F6DC67",
  "green and blue": "linear-gradient(135deg, #43845C 50%, #4A6FA5 50%)",
  "black and coral": "linear-gradient(135deg, #151515 50%, #EE826C 50%)",
  "red and navy (custom colours on request)": "linear-gradient(135deg, #C0392B 50%, #243452 50%)",
  cream: "#F5F0E1",
  "sage green": "#9CAF88",
  charcoal: "#36454F",
  blue: "#4A6FA5",
  "dusty pink": "#D8A7B1",
  "mustard yellow": "#E1AD01",
  white: "#FFFFFF",
  purple: "#7E5A9B",
  brown: "#7B5E42",
  grey: "#9A9A9A",
  red: "#C0392B",
  maroon: "#6E1423",
  black: "#151515",
};
