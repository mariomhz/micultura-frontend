import type { Event } from "@/types";

type Dates = Pick<Event, "fecha" | "fechaFin">;

/** Parse "YYYY-MM-DD" as a local day; new Date(iso) alone would use UTC. */
export function toDate(iso: string): Date {
  return new Date(iso + "T00:00:00");
}

/** "5 feb 2027", or "5 feb 2027 – 7 feb 2027" for exhibitions and runs. */
export function formatEventDates(
  event: Dates,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }
): string {
  const start = toDate(event.fecha).toLocaleDateString("es-ES", options);
  if (!event.fechaFin) return start;
  return `${start} – ${toDate(event.fechaFin).toLocaleDateString("es-ES", options)}`;
}

/** Last day the event can be attended. */
export function lastDay(event: Dates): string {
  return event.fechaFin ?? event.fecha;
}

export function isOnDay(event: Dates, day: string): boolean {
  return event.fecha <= day && day <= lastDay(event);
}

/** The day after, for calendars whose end date is exclusive. */
export function dayAfter(iso: string): string {
  const date = toDate(iso);
  date.setDate(date.getDate() + 1);
  return toIsoDate(date);
}

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
