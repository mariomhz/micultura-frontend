import EventArt from "@/components/art/EventArt";
import Icon from "@/components/Icon";
import VenueMap from "@/components/map/VenueMap";
import { formatEventDates } from "@/lib/eventDates";
import { displayTitle, priceOf } from "@/lib/eventText";
import type { Event } from "@/types";
import SaveEventButton from "./SaveEventButton";
import ShareButtons from "./ShareButtons";

function ticketNote(event: Event): string {
  if (event.agotado) return "Entradas agotadas. Consulta la página oficial por si se liberan más.";
  if (event.precio === 0) {
    return event.enlaceCompra ? "Reserva tu plaza en la web oficial." : "Consulta en la página oficial si hace falta reservar.";
  }
  if (event.precio !== null) return "Precio por entrada.";
  return event.enlaceCompra ? "El precio aparece en la web de entradas." : "Consulta precio e inscripción en la página oficial.";
}

export default function EventDetail({ event }: { event: Event }) {
  const dates = formatEventDates(
    event,
    event.fechaFin
      ? { day: "numeric", month: "long", year: "numeric" }
      : { weekday: "long", day: "numeric", month: "long", year: "numeric" }
  );
  // Exhibitions have no start time; opening hours are on the official page.
  const time = event.hora?.slice(0, 5) ?? (event.fechaFin ? "Consultar horario" : "Hora por confirmar");
  const place = encodeURIComponent(
    event.latitud != null && event.longitud != null ? `${event.latitud},${event.longitud}` : event.ubicacion
  );

  return (
    <main id="contenido">
      <section className="over event-hero">
        <EventArt id={event.id} category={event.categoria.nombre} width={1100} height={620} />
        <div className="wrap">
          <p>{event.categoria.nombre}</p>
          <h1>{displayTitle(event.titulo)}</h1>
        </div>
      </section>

      <div className="wrap event-body">
        <div>
          <p className="lead">{event.descripcion}</p>
          {event.enlaceInfo && (
            <p>
              <a className="link" href={event.enlaceInfo} target="_blank" rel="noopener noreferrer">
                Ver la página oficial del evento
              </a>
              <span className="fine">Fuente: {event.fuente}. Confirma allí la información antes de ir.</span>
            </p>
          )}
          <ShareButtons event={event} />
        </div>

        <aside>
          <dl>
            <div><dt>Cuándo</dt><dd className="cap">{dates}</dd></div>
            <div><dt>Hora</dt><dd>{time}</dd></div>
            <div>
              <dt>Dónde</dt>
              <dd>
                {event.ubicacion}
                <a className="link small" href={`https://www.google.com/maps/search/?api=1&query=${place}`} target="_blank" rel="noopener noreferrer">
                  Abrir en Google Maps
                </a>
              </dd>
            </div>
            <div><dt>Precio</dt><dd>{priceOf(event)}<small>{ticketNote(event)}</small></dd></div>
          </dl>
          <div className="actions">
            {event.enlaceCompra && !event.agotado && (
              <a className="button solid" href={event.enlaceCompra} target="_blank" rel="noopener noreferrer">
                {event.precio === 0 ? "Reservar" : "Comprar entrada"} <Icon name="out" />
              </a>
            )}
            <SaveEventButton eventoId={event.id} />
          </div>
        </aside>
      </div>

      {event.latitud != null && event.longitud != null && (
        <div className="event-map"><VenueMap position={[event.latitud, event.longitud]} label={event.ubicacion} /></div>
      )}
    </main>
  );
}
