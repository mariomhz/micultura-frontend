"use client";

import L from "leaflet";
import Link from "next/link";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { displayTitle, shortDates } from "@/lib/eventText";
import type { Event } from "@/types";

export interface Place {
  position: [number, number];
  label: string;
  events: Event[];
}

function pin(count: number) {
  return L.divIcon({
    className: "pin",
    html: count > 0 ? String(count) : "",
    iconSize: count > 0 ? [48, 48] : [20, 20],
  });
}

export default function PlacesMap({ places }: { places: Place[] }) {
  return (
    <MapContainer
      bounds={L.latLngBounds(places.map((p) => p.position))}
      boundsOptions={{ padding: [90, 90], maxZoom: 15 }}
      scrollWheelZoom={false}
      className="map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {places.map(({ position, label, events }) => (
        <Marker
          key={position.join()}
          position={position}
          icon={pin(events.length)}
          title={events.length > 0 ? `${label}: ${events.length} ${events.length === 1 ? "evento" : "eventos"}` : label}
        >
          <Popup minWidth={250} maxWidth={320}>
            <h2>{label}</h2>
            {events.length > 0 && (
              <ul>
                {events.map((event) => (
                  <li key={event.id}>
                    <Link href={`/events/${event.id}`}>
                      <strong>{displayTitle(event.titulo)}</strong>
                      <span className="mono">{shortDates(event)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
