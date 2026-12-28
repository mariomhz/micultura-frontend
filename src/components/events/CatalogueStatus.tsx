"use client";

import { useCatalogue } from "@/lib/catalogue";

/** Explains a sleeping server; silent when everything is normal. */
export default function CatalogueStatus() {
  const { status } = useCatalogue();
  const text = {
    loading: "Cargando la agenda…",
    live: "",
    saved: "El servidor está despertando. Mientras tanto ves la última agenda guardada.",
    waking: "El servidor está despertando. Los eventos aparecerán solos en un par de minutos.",
    down: "El servidor no responde. Vuelve a intentarlo más tarde.",
  }[status];
  return <p className="status" role="status">{text}</p>;
}
