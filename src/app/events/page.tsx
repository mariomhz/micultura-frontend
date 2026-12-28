import { Suspense } from "react";
import Agenda from "@/components/events/Agenda";

export const metadata = {
  title: "Agenda",
  description: "Todos los próximos conciertos, exposiciones, obras de teatro, películas y pruebas deportivas de Tenerife.",
};

export default function EventsPage() {
  return <main id="contenido" className="wrap page"><Suspense><Agenda /></Suspense></main>;
}
