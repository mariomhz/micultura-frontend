import Link from "next/link";
import { displayTitle, shortDates, shortNote, shortPlace } from "@/lib/eventText";
import type { Event } from "@/types";

/** One line of an agenda; used wherever events are listed. */
export default function EventRow({ event, action }: { event: Event; action?: React.ReactNode }) {
  return (
    <li className="row">
      <Link href={`/events/${event.id}`}>
        <span className="mono">{shortDates(event)}</span>
        <strong>{displayTitle(event.titulo)}</strong>
        <span className="soft">{shortPlace(event.ubicacion)}</span>
        <span className="mono soft">{shortNote(event) || event.hora?.slice(0, 5)}</span>
      </Link>
      {action}
    </li>
  );
}
