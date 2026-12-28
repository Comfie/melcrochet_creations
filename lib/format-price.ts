const amount = new Intl.NumberFormat("en-ZA", { maximumFractionDigits: 2, useGrouping: true });
export const QUOTE_NOTE = "Size, yarn and design affect the final price.";

export function startingPrice(type: "FIXED" | "QUOTE", price: unknown) {
  return type === "FIXED" && price != null && Number.isFinite(Number(price)) ? Number(price) : null;
}

export function formatPrice(type: "FIXED" | "QUOTE", price: unknown, currency = "ZAR"): string {
  if (price == null) return "Price on request";
  const value = amount.format(Number(price)).replace(/\s/g, "\u00a0");
  return `${type === "QUOTE" ? "From " : ""}${currency === "ZAR" ? "R" : currency}${value}`;
}
