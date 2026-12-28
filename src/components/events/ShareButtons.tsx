"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { formatEventDates } from "@/lib/eventDates";
import { displayTitle } from "@/lib/eventText";
import type { Event } from "@/types";

const noSubscription = () => () => {};

export default function ShareButtons({ event }: { event: Event }) {
  // Browser-only values: empty on the server so both HTML versions match.
  const url = useSyncExternalStore(noSubscription, () => window.location.href, () => "");
  const canShare = useSyncExternalStore(noSubscription, () => !!navigator.share, () => false);
  const title = displayTitle(event.titulo);
  const text = `${title}, ${formatEventDates(event)}, ${event.ubicacion}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado");
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  }

  return (
    <div className="share">
      <span className="soft">Compartir</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <button type="button" onClick={copy}>Copiar enlace</button>
      {canShare && (
        <button type="button" onClick={() => void navigator.share({ title, text, url }).catch(() => {})}>Más opciones</button>
      )}
    </div>
  );
}
