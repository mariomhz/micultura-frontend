"use client";

import { useRef } from "react";
import Link from "next/link";
import EventArt from "@/components/art/EventArt";
import Icon from "@/components/Icon";
import { useCatalogue } from "@/lib/catalogue";
import { toDate, toIsoDate } from "@/lib/eventDates";
import { displayTitle, isRunning, shortDates, shortNote, shortPlace } from "@/lib/eventText";

const MIN_EVENTS = 4;

export default function Week() {
  const { events } = useCatalogue();
  const strip = useRef<HTMLDivElement>(null);

  const limit = new Date();
  limit.setDate(limit.getDate() + 7);
  const thisWeek = events.filter((e) => e.fecha <= toIsoDate(limit));
  // A quiet week would leave the row almost empty.
  const enough = thisWeek.length >= MIN_EVENTS;
  const shown = enough ? thisWeek : events.slice(0, MIN_EVENTS + 2);

  function move(direction: 1 | -1) {
    const card = strip.current?.firstElementChild as HTMLElement | null;
    if (card) strip.current?.scrollBy({ left: direction * card.offsetWidth * 1.08, behavior: "smooth" });
  }

  if (events.length === 0) return null;

  return (
    <section className="section" aria-labelledby="semana">
      <div className="wrap section-head">
        <h2 id="semana">{enough ? "Esta semana" : "Próximamente"}</h2>
        <div>
          <button type="button" className="plain" onClick={() => move(-1)} aria-label="Anteriores"><Icon name="left" /></button>
          <button type="button" className="plain" onClick={() => move(1)} aria-label="Siguientes"><Icon name="right" /></button>
        </div>
      </div>
      <div className="strip" ref={strip}>
        {shown.map((event) => {
          // A run already under way may not play today, so show when it ends.
          const running = isRunning(event) && !!event.fechaFin;
          const day = toDate(running ? event.fechaFin! : event.fecha);
          return (
            <Link key={event.id} href={`/events/${event.id}`} className="tile">
              <div className="art">
                <EventArt id={event.id} category={event.categoria.nombre} />
                <p className="mono"><span>{event.categoria.nombre}</span><span>{shortNote(event)}</span></p>
                <p className="day">
                  {running && <small className="mono">hasta el</small>}
                  {day.getDate()}
                  {running && <small className="mono">{day.toLocaleDateString("es-ES", { month: "short" })}</small>}
                </p>
              </div>
              <h3>{displayTitle(event.titulo)}</h3>
              <p className="mono soft">{shortDates(event)}{event.hora && `, ${event.hora.slice(0, 5)}`}</p>
              <p className="soft">{shortPlace(event.ubicacion)}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
