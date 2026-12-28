import type { Event } from "@/types";
import { formatEventDates, toDate, toIsoDate } from "@/lib/eventDates";

/** Some venues publish titles in capitals ("BRUCE LIU"). */
export function displayTitle(title: string): string {
  if (title !== title.toUpperCase()) return title;
  return title
    .toLowerCase()
    .replace(/(^|[\s–—-])(\p{L})/gu, (_, before: string, letter: string) => before + letter.toUpperCase());
}

export function formatPrice(precio: number | null): string {
  if (precio === null) return "Consultar precio";
  return precio === 0 ? "Gratis" : `${precio.toLocaleString("es-ES")} €`;
}

export function priceOf(event: Event): string {
  return event.agotado ? "Agotado" : formatPrice(event.precio);
}

/** Only what helps while browsing: most prices are not published. */
export function shortNote(event: Event): string {
  if (event.agotado) return "Agotado";
  return event.precio === null ? "" : formatPrice(event.precio);
}

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/** Started before today and not finished yet. */
export function isRunning(event: Event): boolean {
  return event.fecha < toIsoDate(new Date());
}

export function shortDates(event: Event): string {
  if (isRunning(event) && event.fechaFin) {
    return `Hasta el ${toDate(event.fechaFin).toLocaleDateString("es-ES", SHORT)}`;
  }
  return formatEventDates(event, event.fechaFin ? SHORT : { weekday: "short", ...SHORT });
}

/** "Auditorio de Tenerife (Sala Sinfónica), Santa Cruz…" → "Auditorio de Tenerife" */
export function shortPlace(place: string): string {
  if (place.startsWith("TEA ")) return "TEA, Santa Cruz";
  return place.replace(/ \(.*?\)/, "").replace("Auditorio de Tenerife, Santa Cruz de Tenerife", "Auditorio de Tenerife");
}

/** For searching without worrying about accents or capitals. */
export function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
