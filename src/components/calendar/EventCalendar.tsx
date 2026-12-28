"use client";

import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { DateClickArg } from "@fullcalendar/interaction";
import type { EventClickArg } from "@fullcalendar/core";
import { useRouter } from "next/navigation";
import { useEvents } from "@/hooks/useEvents";
import { getCategoryColor } from "@/lib/categoryColors";
import { dayAfter, isOnDay, lastDay } from "@/lib/eventDates";
import type { Event } from "@/types";
import EventListPanel from "./EventListPanel";

export default function EventCalendar() {
  const router = useRouter();
  // Pull the full catalog so every month renders pins, not just the next ~20
  // chronological events the default page size returns.
  const { events } = useEvents({ size: 100 });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [panelEvents, setPanelEvents] = useState<Event[]>([]);

  const fcEvents = events.map((e) => ({
    id: String(e.id),
    title: e.titulo,
    start: e.fecha,
    end: dayAfter(lastDay(e)),
    allDay: true,
    backgroundColor: getCategoryColor(e.categoria?.nombre),
    borderColor: "#1a1a1a",
    textColor: "#fff",
  }));

  function handleDateClick(info: DateClickArg) {
    const dateStr = info.dateStr;
    setSelectedDate(dateStr);
    setPanelEvents(events.filter((e) => isOnDay(e, dateStr)));
  }

  function handleEventClick(info: EventClickArg) {
    info.jsEvent.preventDefault();
    router.push(`/events/${info.event.id}`);
  }

  function handleClosePanel() {
    setSelectedDate(null);
    setPanelEvents([]);
  }

  return (
    <div>
      <div className="neo-calendar-wrapper">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale="es"
          events={fcEvents}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "",
          }}
          buttonText={{ today: "Hoy" }}
          height="auto"
          dayMaxEvents={3}
        />
      </div>

      <EventListPanel
        date={selectedDate}
        events={panelEvents}
        onClose={handleClosePanel}
      />
    </div>
  );
}
