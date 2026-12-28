"use client";

import L from "leaflet";
import { Marker, Popup } from "react-leaflet";
import type { Event } from "@/types";
import { getCategoryColor } from "@/lib/categoryColors";
import EventPopup, { VenuePopup } from "./EventPopup";

function createNeoIcon(events: Event[]) {
  const [first] = events;
  const color = getCategoryColor(first.categoria?.nombre);
  const label = events.length > 1 ? events.length : (first.categoria?.icono ?? "📍");
  return L.divIcon({
    className: "",
    html: `
      <div class="neo-marker" style="--marker-color: ${color}">
        <div class="neo-marker-inner">${label}</div>
      </div>
    `,
    iconSize: [36, 44],
    iconAnchor: [18, 44],
    popupAnchor: [0, -44],
  });
}

interface EventMarkerProps {
  position: [number, number];
  /** Every event at this place, soonest first. */
  events: Event[];
}

export default function EventMarker({ position, events }: EventMarkerProps) {
  return (
    <Marker
      position={position}
      icon={createNeoIcon(events)}
      // EventMap reads the leading number to label clusters.
      title={events.length > 1 ? `${events.length} eventos` : `1 evento: ${events[0].titulo}`}
    >
      <Popup>
        {events.length > 1 ? <VenuePopup events={events} /> : <EventPopup event={events[0]} />}
      </Popup>
    </Marker>
  );
}
