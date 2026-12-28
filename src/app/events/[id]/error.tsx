"use client";

import { startTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="neo-card p-8 max-w-md text-center space-y-4" role="alert">
        <h1 className="text-2xl font-bold">No pudimos cargar el evento</h1>
        <p className="font-body text-neo-gray">
          El servidor puede estar despertando. Espera un minuto y vuelve a intentarlo.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={handleRetry} className="neo-btn neo-btn-purple">
            Reintentar
          </button>
          <Link href="/events" className="neo-btn bg-neo-cream">
            Ver todos los eventos
          </Link>
        </div>
      </div>
    </main>
  );
}
