"use client";

import dynamic from "next/dynamic";
import CatalogueStatus from "@/components/events/CatalogueStatus";
import EventRow from "@/components/events/EventRow";
import { useCatalogue } from "@/lib/catalogue";
import { shortPlace } from "@/lib/eventText";
import type { Event } from "@/types";
import type { Place } from "./PlacesMap";

const PlacesMap = dynamic(() => import("./PlacesMap"), { ssr: false });

/** Events at one venue share coordinates; stacked pins would hide them. */
function groupByPlace(events: Event[]): Place[] {
  const places = new Map<string, Place>();
  for (const event of events) {
    if (event.latitud == null || event.longitud == null) continue;
    const key = `${event.latitud},${event.longitud}`;
    const place = places.get(key);
    if (place) place.events.push(event);
    else places.set(key, { position: [event.latitud, event.longitud], label: shortPlace(event.ubicacion), events: [event] });
  }
  return [...places.values()];
}

export default function EventMap() {
  const { events } = useCatalogue();
  const places = groupByPlace(events);
  const elsewhere = events.filter((e) => e.latitud == null || e.longitud == null);

  return (
    <>
      <div className="wrap"><CatalogueStatus /></div>
      <div className="map-page">{places.length > 0 && <PlacesMap places={places} />}</div>
      {elsewhere.length > 0 && (
        <section className="wrap section">
          <div className="section-head"><h2>Sin punto en el mapa</h2></div>
          <p className="soft">La organización no publica la ubicación exacta de estos eventos.</p>
          <ul className="rows">{elsewhere.map((event) => <EventRow key={event.id} event={event} />)}</ul>
        </section>
      )}
    </>
  );
}
