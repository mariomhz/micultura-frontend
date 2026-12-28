"use client";

// The event list shared by every page. It is loaded once and kept while
// navigating, so moving between agenda, calendar and map is instant.

import { useSyncExternalStore } from "react";
import { lastDay, toIsoDate } from "@/lib/eventDates";
import { fetchAllEvents } from "@/services/events.service";
import type { Event } from "@/types";

export interface Catalogue {
  events: Event[];
  /**
   * live: from the API. saved: the last real copy, while the API sleeps.
   * waking: the API sleeps and there is no copy. down: gave up waiting.
   */
  status: "loading" | "live" | "saved" | "waking" | "down";
}

// Free hosting takes a minute or two to wake, so keep asking for a while.
const RETRY_MS = 15_000;
const MAX_RETRIES = 12;
const FRESH_MS = 10 * 60_000;

const INITIAL: Catalogue = { events: [], status: "loading" };
let state = INITIAL;
let loadedAt = 0;
let loading = false;
const listeners = new Set<() => void>();

function publish(next: Catalogue) {
  state = next;
  listeners.forEach((listener) => listener());
}

/** Copy kept by app/catalogo/route.ts; null when there is none. */
async function fetchSaved(): Promise<Event[] | null> {
  try {
    const res = await fetch("/catalogo");
    if (!res.ok) return null;
    const today = toIsoDate(new Date());
    return ((await res.json()) as Event[]).filter((e) => lastDay(e) >= today);
  } catch {
    return null;
  }
}

async function load(attempt = 0): Promise<void> {
  loading = true;
  try {
    publish({ events: await fetchAllEvents(), status: "live" });
    // Lets the server renew its copy while the API is awake.
    if (loadedAt === 0) void fetchSaved();
    loadedAt = Date.now();
    loading = false;
  } catch {
    if (attempt === 0 && state.status !== "live") {
      const saved = await fetchSaved();
      publish(saved ? { events: saved, status: "saved" } : { events: [], status: "waking" });
    }
    if (attempt < MAX_RETRIES) {
      setTimeout(() => void load(attempt + 1), RETRY_MS);
    } else {
      loading = false;
      if (state.status === "waking") publish({ events: [], status: "down" });
    }
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!loading && Date.now() - loadedAt > FRESH_MS) void load();
  return () => listeners.delete(listener);
}

export function useCatalogue(): Catalogue {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL);
}
