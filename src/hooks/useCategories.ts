"use client";

import { useState, useEffect } from "react";
import type { Category } from "@/types";
import { categoriesService } from "@/services/categories.service";
import { mockCategories } from "@/mocks/events";

interface UseCategoriesResult {
  categories: Category[];
  loading: boolean;
  usingMock: boolean;
}

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

const RETRY_DELAY_MS = 15_000;
const MAX_RETRIES = 12;

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>(USE_MOCKS ? mockCategories : []);
  const [loading, setLoading] = useState(!USE_MOCKS);

  useEffect(() => {
    if (USE_MOCKS) return;

    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    // The service returns an empty list when the server is asleep and nothing
    // has been saved yet, so ask again until it wakes.
    const load = (attempt: number) => {
      categoriesService.getAll().then((data) => {
        if (cancelled) return;
        setCategories(data);
        setLoading(false);
        if (data.length === 0 && attempt < MAX_RETRIES) {
          retryTimer = setTimeout(() => load(attempt + 1), RETRY_DELAY_MS);
        }
      });
    };
    load(0);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, []);

  return { categories, loading, usingMock: USE_MOCKS };
}
