"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Icon from "@/components/Icon";
import { useAuth } from "@/context/AuthContext";
import { isEventSaved, saveEvent, unsaveEvent } from "@/services/users";

/**
 * Anonymous visitors go to /login and come back. For signed-in users it flips
 * at once and rolls back if the API call fails.
 */
export default function SaveEventButton({ eventoId }: { eventoId: number }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [saved, setSaved] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;
    isEventSaved(eventoId)
      .catch(() => false)
      .then((s) => {
        if (!cancelled) setSaved(s);
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, eventoId]);

  async function handleClick() {
    if (!isAuthenticated) {
      router.push(`/login?next=/events/${eventoId}`);
      return;
    }
    if (pending || saved === null) return;

    const next = !saved;
    setPending(true);
    setSaved(next);
    try {
      await (next ? saveEvent(eventoId) : unsaveEvent(eventoId));
      toast.success(next ? "Evento guardado en tu perfil" : "Evento eliminado de guardados");
    } catch (err) {
      setSaved(!next);
      toast.error(err instanceof Error ? err.message : "No se pudo actualizar");
    } finally {
      setPending(false);
    }
  }

  const isOn = isAuthenticated && saved === true;
  return (
    <button
      type="button"
      className="button"
      onClick={handleClick}
      disabled={pending || authLoading}
      aria-pressed={isOn}
      aria-label={isOn ? "Quitar de guardados" : "Guardar evento"}
    >
      <Icon name="save" filled={isOn} />
      {isOn ? "Guardado" : "Guardar"}
    </button>
  );
}
