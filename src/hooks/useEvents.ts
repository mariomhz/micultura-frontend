"use client";

import { useState, useEffect } from "react";
import type { Event } from "@/types";
import { eventsService, type EventsParams } from "@/services/events.service";
import { mockEvents } from "@/mocks/events";

// Explicit mock mode: set NEXT_PUBLIC_USE_MOCKS=true in .env.local
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

// While showing the snapshot, keep asking for the live catalogue: a sleeping
// server takes a minute or two to wake. Give up after about five minutes.
const RETRY_DELAY_MS = 15_000;
const MAX_RETRIES = 12;

interface UseEventsResult {
  events: Event[];
  loading: boolean;
  error: string | null;
  usingMock: boolean;
}

interface LoadedEvents {
  /** Params this result belongs to; a mismatch means a newer load is running. */
  key: string | null;
  events: Event[];
  error: string | null;
  usingMock: boolean;
  /** The server is asleep and there is no saved catalogue to show. */
  waking: boolean;
}

const NOT_LOADED: LoadedEvents = { key: null, events: [], error: null, usingMock: false, waking: false };

export function useEvents(params: EventsParams = {}): UseEventsResult {
  const [result, setResult] = useState<LoadedEvents>(NOT_LOADED);

  // Stringify so the effect only re-runs when values actually change
  const key = JSON.stringify(params);

  useEffect(() => {
    if (USE_MOCKS) return;

    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const load = (attempt: number) => {
      eventsService
        .getAll(JSON.parse(key) as EventsParams)
        .then((data) => {
          if (cancelled) return;
          const fromSnapshot = data.fromSnapshot === true;
          // Later snapshot results are identical; don't re-render for them.
          if (!fromSnapshot || attempt === 0) {
            setResult({
              key,
              events: data.content ?? [],
              error: null,
              usingMock: fromSnapshot,
              waking: data.unavailable === true,
            });
          }
          if (data.unavailable && attempt === MAX_RETRIES) {
            throw new Error("El servidor no responde. Vuelve a intentarlo más tarde.");
          }
          if (fromSnapshot && attempt < MAX_RETRIES) {
            retryTimer = setTimeout(() => load(attempt + 1), RETRY_DELAY_MS);
          }
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          const error =
            err instanceof Error ? err.message : "Error al cargar los eventos";
          setResult({ key, events: [], error, usingMock: false, waking: false });
        });
    };
    load(0);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [key]);

  if (USE_MOCKS) {
    const events =
      params.category != null
        ? mockEvents.filter((e) => e.categoria.id === params.category)
        : mockEvents;
    return { events, loading: false, error: null, usingMock: true };
  }

  const current = result.key === key;
  const loading = !current || result.waking;
  return {
    events: result.events,
    loading,
    error: loading ? null : result.error,
    usingMock: current && result.usingMock,
  };
}
