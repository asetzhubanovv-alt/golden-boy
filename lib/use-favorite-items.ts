"use client";

import { useFavorites } from "@/components/providers/favorites-provider";

export function useFavoriteItems() {
  return useFavorites();
}
