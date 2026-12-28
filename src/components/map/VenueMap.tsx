"use client";

import dynamic from "next/dynamic";

// Leaflet needs the browser, so it never runs on the server.
const PlacesMap = dynamic(() => import("./PlacesMap"), { ssr: false });

export default function VenueMap({ position, label }: { position: [number, number]; label: string }) {
  return <PlacesMap places={[{ position, label, events: [] }]} />;
}
