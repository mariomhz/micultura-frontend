// Browser side of the saved catalogue (see app/catalogo/route.ts).

import { lastDay, toIsoDate } from "@/lib/eventDates";
import type { Category, Event, PaginatedResponse } from "@/types";
import type { EventsParams } from "@/services/events.service";

/** Null when no copy has been saved yet. */
export async function loadSavedCatalogue(): Promise<Event[] | null> {
  try {
    const res = await fetch("/catalogo");
    return res.ok ? ((await res.json()) as Event[]) : null;
  } catch {
    return null;
  }
}

let refreshed = false;

/** Once per visit, while the API is awake, let the server renew its copy. */
export function refreshSavedCatalogue(): void {
  if (refreshed || typeof window === "undefined") return;
  refreshed = true;
  void loadSavedCatalogue();
}

export function categoriesOf(events: Event[]): Category[] {
  const byId = new Map(events.map((e) => [e.categoria.id, e.categoria]));
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

/** Mirrors the filters the backend applies in EventoSpecification. */
export function filterCatalogue(
  events: Event[],
  params: EventsParams
): PaginatedResponse<Event> {
  const today = toIsoDate(new Date());
  const search = params.search?.trim().toLowerCase();
  const { category, fechaDesde, fechaHasta, precioMin, precioMax } = params;

  const matches = events.filter(
    (e) =>
      lastDay(e) >= today &&
      (category == null || e.categoria.id === category) &&
      (!search ||
        e.titulo.toLowerCase().includes(search) ||
        e.descripcion.toLowerCase().includes(search)) &&
      (!fechaDesde || lastDay(e) >= fechaDesde) &&
      (!fechaHasta || e.fecha <= fechaHasta) &&
      (precioMin == null || (e.precio !== null && e.precio >= precioMin)) &&
      (precioMax == null || (e.precio !== null && e.precio <= precioMax))
  );

  const size = params.size ?? 20;
  const page = params.page ?? 0;
  const totalPages = Math.ceil(matches.length / size);
  return {
    content: matches.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: matches.length,
    totalPages,
    last: page >= totalPages - 1,
  };
}
