"use client";

import { startTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Notice from "@/components/layout/Notice";

/** Shown when the API is down or still waking up, as opposed to a 404. */
export default function EventError({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();

  function handleRetry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <Notice title="No pudimos cargar el evento" text="El servidor puede estar despertando. Espera un minuto y vuelve a intentarlo.">
      <button type="button" onClick={handleRetry} className="button">Reintentar</button>
      <Link href="/events" className="button">Ver la agenda</Link>
    </Notice>
  );
}
