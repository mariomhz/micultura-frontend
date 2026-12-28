"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import type { Event } from "@/types";
import {
  listSavedEvents,
  unsaveEvent,
} from "@/services/users";
import EventRow from "@/components/events/EventRow";
import Icon from "@/components/Icon";

export default function SavedEventsList() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listSavedEvents()
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRemove(eventoId: number) {
    if (!events) return;
    const previous = events;
    setEvents(events.filter((e) => e.id !== eventoId));
    try {
      await unsaveEvent(eventoId);
      toast.success("Evento eliminado de guardados");
    } catch (err) {
      setEvents(previous);
      const msg = err instanceof Error ? err.message : "No se pudo eliminar";
      toast.error(msg);
    }
  }

  if (error) return <p className="error" role="alert">{error}</p>;
  if (events === null) return <p className="soft">Cargando guardados…</p>;
  if (events.length === 0) {
    return (
      <p className="soft">
        Aún no has guardado ningún evento. <Link href="/events" className="link">Ver la agenda</Link>
      </p>
    );
  }

  return (
    <ul className="rows compact">
      {events.map((event) => (
        <EventRow
          key={event.id}
          event={event}
          action={
            <button type="button" className="plain" onClick={() => handleRemove(event.id)} aria-label={`Quitar de guardados: ${event.titulo}`}>
              <Icon name="close" />
            </button>
          }
        />
      ))}
    </ul>
  );
}
