"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import CatalogueStatus from "@/components/events/CatalogueStatus";
import EventRow from "@/components/events/EventRow";
import { useCatalogue } from "@/lib/catalogue";
import { dayAfter, isOnDay, lastDay, toDate, toIsoDate } from "@/lib/eventDates";
import { displayTitle } from "@/lib/eventText";
import { paletteOf } from "@/lib/palette";

export default function EventCalendar() {
  const router = useRouter();
  const { events } = useCatalogue();
  const [day, setDay] = useState(() => toIsoDate(new Date()));
  const onDay = events.filter((event) => isOnDay(event, day));

  return (
    <>
      <CatalogueStatus />
      <div className="calendar">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale="es"
          firstDay={1}
          headerToolbar={{ left: "title", center: "", right: "today prev,next" }}
          buttonText={{ today: "Hoy" }}
          buttonHints={{ prev: "Mes anterior", next: "Mes siguiente" }}
          moreLinkContent={({ num }) => `+${num}`}
          height="auto"
          dayMaxEvents={3}
          events={events.map((event) => {
            const { solid } = paletteOf(event.categoria.nombre);
            return {
              id: String(event.id),
              title: displayTitle(event.titulo),
              start: event.fecha,
              end: dayAfter(lastDay(event)),
              allDay: true,
              backgroundColor: solid,
              borderColor: solid,
            };
          })}
          dayCellClassNames={({ date }) => (toIsoDate(date) === day ? "chosen" : "")}
          dateClick={({ dateStr }) => setDay(dateStr)}
          eventClick={({ event }) => router.push(`/events/${event.id}`)}
        />
      </div>
      <section className="section" aria-live="polite">
        <div className="section-head">
          <h2 className="cap">{toDate(day).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}</h2>
        </div>
        {onDay.length > 0 ? (
          <ul className="rows">{onDay.map((event) => <EventRow key={event.id} event={event} />)}</ul>
        ) : (
          <p className="soft">No hay eventos este día.</p>
        )}
        <p className="fine">Los eventos de varios días pueden no tener función a diario. Consulta las fechas en su página.</p>
      </section>
    </>
  );
}
