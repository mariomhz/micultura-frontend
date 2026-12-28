import EventCalendar from "@/components/calendar/EventCalendar";

export const metadata = { title: "Calendario", description: "Los eventos de Tenerife, mes a mes." };

export default function CalendarPage() {
  return (
    <main id="contenido" className="wrap page">
      <div className="section-head"><h1>Calendario</h1></div>
      <EventCalendar />
    </main>
  );
}
