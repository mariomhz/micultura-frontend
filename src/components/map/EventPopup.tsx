"use client";

import Link from "next/link";
import type { Event } from "@/types";
import { getCategoryColor, formatPrice } from "@/lib/categoryColors";
import { formatEventDates } from "@/lib/eventDates";

interface EventPopupProps {
  event: Event;
}

export default function EventPopup({ event }: EventPopupProps) {
  const color = getCategoryColor(event.categoria?.nombre);

  return (
    <div className="p-3 min-w-[200px]">
      <h4 className="font-bold text-sm leading-tight mb-1">{event.titulo}</h4>
      <p className="text-xs text-neo-gray mb-1">
        {formatEventDates(event)}{event.hora && ` · ${event.hora}`}
      </p>
      <span
        className="neo-tag text-[10px] mb-2 inline-block"
        style={{ backgroundColor: color, color: "#fff" }}
      >
        {event.categoria?.icono} {event.categoria?.nombre}
      </span>
      <p className="text-xs mb-1">{event.ubicacion}</p>
      <p className="text-xs font-bold mb-3">{event.agotado ? "Agotado" : formatPrice(event.precio)}</p>
      <Link
        href={`/events/${event.id}`}
        className="neo-btn neo-btn-purple text-xs py-1 px-3 w-full text-center"
      >
        Ver Detalles
      </Link>
    </div>
  );
}

/** Venues host many events, so one pin lists them all. */
export function VenuePopup({ events }: { events: Event[] }) {
  return (
    <div className="p-3 min-w-[220px]">
      <h4 className="font-bold text-sm leading-tight mb-2">{events.length} eventos aquí</h4>
      <ul className="max-h-56 overflow-y-auto space-y-2 pr-1">
        {events.map((event) => (
          <li key={event.id}>
            <Link href={`/events/${event.id}`} className="block text-xs hover:underline">
              <span className="block font-bold leading-tight">{event.titulo}</span>
              <span className="text-neo-gray">
                {formatEventDates(event)}{event.hora && ` · ${event.hora}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
