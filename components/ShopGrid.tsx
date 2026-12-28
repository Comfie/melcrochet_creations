"use client";
import { useShopFilters } from "@/hooks/useShopFilters";
import { type ReactNode } from "react";
import ProductCard from "./ProductCard";
import type { toCardProduct } from "@/lib/catalogue";

function days(value: string | null) {
  const match = value?.match(/(\d+).*?(day|week)/i);
  return match ? Number(match[1]) * (match[2].toLowerCase() === "week" ? 7 : 1) : Infinity;
}
export default function ShopGrid({
  cards,
  children,
}: {
  cards: ReturnType<typeof toCardProduct>[];
  children?: ReactNode;
}) {
  const params = useShopFilters();
  const sort = params.get("sort") ?? "";
  const rawMax = params.get("max") ?? "";
  const max = /^\d+(\.\d*)?$/.test(rawMax) ? rawMax : "";
  function change(key: string, value: string) {
    const url = new URL(location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    history.replaceState(null, "", url);
    window.dispatchEvent(new Event("shop-filter"));
  }
  const visible = cards.filter((c) => !max || (c.priceFrom !== null && c.priceFrom <= Number(max)));
  if (sort === "newest") visible.sort((a, b) => b.createdAt - a.createdAt);
  if (sort === "lead") visible.sort((a, b) => days(a.leadTime) - days(b.leadTime));
  if (sort === "asc" || sort === "desc")
    visible.sort((a, b) =>
      a.priceFrom === null
        ? Number(b.priceFrom !== null)
        : b.priceFrom === null
          ? -1
          : (a.priceFrom - b.priceFrom) * (sort === "asc" ? 1 : -1),
    );
  return (
    <>
      <div className="mt-6 flex flex-wrap items-end gap-5 border-b border-ink/15 pb-6">
        <label className="text-sm">
          Sort by
          <select className="field" value={sort} onChange={(e) => change("sort", e.target.value)}>
            <option value="">Featured</option>
            <option value="newest">Newest</option>
            <option value="asc">Price low to high</option>
            <option value="desc">Price high to low</option>
            <option value="lead">Shortest lead time</option>
          </select>
        </label>
        <label className="text-sm">
          Maximum price (R)
          <input
            type="number"
            min="0"
            step="any"
            className="field max-w-40"
            placeholder="Any price"
            value={max}
            onChange={(e) => change("max", e.target.value)}
          />
        </label>
        <span role="status" className="py-3 text-sm">
          {visible.length} of {cards.length} shown
        </span>
      </div>
      {!visible.length && (
        <p className="py-10">
          No listed prices in this range.{" "}
          <button className="min-h-11 underline" onClick={() => change("max", "")}>
            Clear price filter
          </button>
        </p>
      )}
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-16">
        {visible.flatMap((product, i) => {
          const item = (
            <li className="min-w-0" key={product.id}>
              <ProductCard product={product} preload={i < 2} />
            </li>
          );
          return children && i === 6 && visible.length > 7 ? [item, children] : [item];
        })}
      </ul>
    </>
  );
}
