// GET /api/events

import { apiFetchWithTimeout } from "@/lib/api";
import type { Event, PaginatedResponse } from "@/types";

const PAGE_SIZE = 100; // backend maximum

/** Every upcoming event, soonest first. */
export async function fetchAllEvents(): Promise<Event[]> {
  const events: Event[] = [];
  for (let page = 0; ; page++) {
    const response = await apiFetchWithTimeout(`/api/events?size=${PAGE_SIZE}&page=${page}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as PaginatedResponse<Event>;
    events.push(...data.content);
    if (data.last || data.content.length === 0) return events;
  }
}
