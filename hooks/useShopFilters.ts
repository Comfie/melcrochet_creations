"use client";
import { useSyncExternalStore } from "react";

function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("shop-filter", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("shop-filter", refresh);
  };
}
export function useShopFilters() {
  const params = new URLSearchParams(
    useSyncExternalStore(
      subscribe,
      () => location.search,
      () => "",
    ),
  );
  return params;
}
