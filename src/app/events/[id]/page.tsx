import { cache } from "react";
import { notFound } from "next/navigation";
import EventDetail from "@/components/events/EventDetail";
import { savedCatalogue } from "@/lib/savedCatalogue.server";
import type { Event } from "@/types";

const API_TIMEOUT_MS = 8000;

interface EventPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Returns null only when the event really does not exist. If the API cannot
 * answer it uses the saved catalogue, and throws if the event is not there, so error.tsx offers a retry instead of a misleading 404.
 * cache() shares one request between generateMetadata and the page.
 */
const fetchEvent = cache(async (id: string): Promise<Event | null> => {
  const numericId = parseInt(id, 10);
  if (isNaN(numericId)) return null;

  // Explicit mock mode, matching useEvents.
  if (process.env.NEXT_PUBLIC_USE_MOCKS === "true") {
    const { mockEvents } = await import("@/mocks/events");
    return mockEvents.find((e) => e.id === numericId) ?? null;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  try {
    const res = await fetch(`${apiUrl}/api/events/${numericId}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Event;
  } catch (error) {
    const saved = await savedCatalogue().catch((): Event[] => []);
    const event = saved.find((e) => e.id === numericId);
    if (event) return event;
    throw error;
  }
});

export async function generateMetadata({ params }: EventPageProps) {
  const { id } = await params;
  let event: Event | null;
  try {
    event = await fetchEvent(id);
  } catch {
    return { title: "MiCultura" }; // the page itself reports the failure
  }
  if (!event) return { title: "Evento no encontrado — MiCultura" };

  return {
    title: `${event.titulo} — MiCultura`,
    description: event.descripcion,
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;
  const event = await fetchEvent(id);

  if (!event) notFound();

  return <EventDetail event={event} />;
}
