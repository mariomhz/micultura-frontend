import type { Event, PaginatedResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const REFRESH_SECONDS = 3600;
const TIMEOUT_MS = 8000;

/**
 * The last real catalogue the API returned, kept in Next's data cache. Failed
 * refreshes leave the previous copy in place, so it outlives the free server
 * going to sleep. Throws when there is no copy yet and the API is down.
 */
export async function savedCatalogue(): Promise<Event[]> {
  const events: Event[] = [];
  for (let page = 0; ; page++) {
    const res = await fetch(`${API_URL}/api/events?size=100&page=${page}`, {
      next: { revalidate: REFRESH_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as PaginatedResponse<Event>;
    events.push(...data.content);
    if (data.last || data.content.length === 0) return events;
  }
}
