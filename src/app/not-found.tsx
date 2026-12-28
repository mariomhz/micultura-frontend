import Link from "next/link";
import Notice from "@/components/layout/Notice";

export const metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <Notice title="Se lo llevó el viento" text="Esta página no existe, o el evento ya no está en la agenda.">
      <Link href="/events" className="button">Ver la agenda</Link>
    </Notice>
  );
}
