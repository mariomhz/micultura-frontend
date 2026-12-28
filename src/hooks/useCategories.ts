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

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>(USE_MOCKS ? mockCategories : []);
  const [loading, setLoading] = useState(!USE_MOCKS);
  const [usingMock, setUsingMock] = useState(USE_MOCKS);

  useEffect(() => {
    if (USE_MOCKS) return;

    categoriesService
      .getAll()
      .then((data) => {
        setCategories(data);
        setLoading(false);
      })
      .catch(() => {
        setCategories(mockCategories);
        setUsingMock(true);
        setLoading(false);
      });
  }, []);

  return { categories, loading, usingMock };
}
