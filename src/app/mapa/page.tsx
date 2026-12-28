import EventMap from "@/components/map/EventMap";

export const metadata = { title: "Mapa", description: "Dónde ocurre cada evento en Tenerife." };

export default function MapPage() {
  return (
    <main id="contenido" className="page">
      <div className="wrap section-head"><h1>Mapa</h1></div>
      <EventMap />
    </main>
  );
}
