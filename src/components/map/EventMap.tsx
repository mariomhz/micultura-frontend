"use client";

import L from "leaflet";
import { MapContainer, TileLayer } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";
import { useEvents } from "@/hooks/useEvents";
import type { Event } from "@/types";
import EventMarker from "./EventMarker";

const TENERIFE_CENTER: [number, number] = [28.29, -16.52];
const TENERIFE_ZOOM = 10;

/** Events at the same venue share coordinates; stacked pins would hide them. */
function groupByPlace(events: Event[]) {
  const places = new Map<string, { position: [number, number]; events: Event[] }>();
  for (const event of events) {
    if (event.latitud == null || event.longitud == null) continue;
    const key = `${event.latitud},${event.longitud}`;
    const place = places.get(key);
    if (place) place.events.push(event);
    else places.set(key, { position: [event.latitud, event.longitud], events: [event] });
  }
  return [...places.entries()];
}

export default function EventMap() {
  // Pull the full catalog so every event renders a pin, not just the next
  // ~20 chronological events the default page size returns.
  const { events } = useEvents({ size: 100 });

  return (
    <MapContainer
      center={TENERIFE_CENTER}
      zoom={TENERIFE_ZOOM}
      scrollWheelZoom={false}
      touchZoom={true}
      dragging={true}
      className="neo-map"
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MarkerClusterGroup
        chunkedLoading
        iconCreateFunction={(cluster: { getAllChildMarkers: () => L.Marker[] }) => {
          const count = cluster
            .getAllChildMarkers()
            .reduce((sum, m) => sum + (parseInt(m.options.title ?? "", 10) || 1), 0);
          return L.divIcon({
            className: "",
            html: `<div class="neo-cluster">${count}</div>`,
            iconSize: [40, 40],
            iconAnchor: [20, 20],
          });
        }}
      >
        {groupByPlace(events).map(([key, place]) => (
          <EventMarker key={key} position={place.position} events={place.events} />
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
}
