"use client";

import { useEffect, useRef, useState } from "react";
import { aiSearch, type AISearchResponse } from "@/services/ai-search.service";
import EventRow from "@/components/events/EventRow";
import Icon from "@/components/Icon";

const SUGGESTIONS = [
  "Algo gratis este fin de semana",
  "Un concierto en Santa Cruz",
  "Un plan para ir con niños",
  "Exposiciones de arte",
];

export default function AskDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AISearchResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // Native modal: traps focus and closes with Escape.
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  async function ask(text: string) {
    const question = text.trim();
    if (!question || loading) return;
    setQuery(question);
    setLoading(true);
    setError("");
    setResult(null);
    try {
      setResult(await aiSearch(question));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pude buscar ahora mismo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="ask"
      aria-label="Preguntar por un plan"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      <div className="ask-body">
        <div className="section-head">
          <h2>¿Qué te apetece hacer?</h2>
          <button type="button" className="plain" onClick={() => dialog.current?.close()} aria-label="Cerrar">
            <Icon name="close" />
          </button>
        </div>

        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(query);
          }}
        >
          <Icon name="ask" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Descríbelo con tus palabras"
            aria-label="Describe el plan que buscas"
            maxLength={500}
          />
          <button type="submit" disabled={loading || !query.trim()}>Buscar</button>
        </form>

        <div aria-live="polite">
          {loading && <p className="soft">Buscando en la agenda…</p>}
          {error && <p className="error">{error}</p>}
          {result && <p className="lead">{result.reasoning}</p>}
          {result?.events.length === 0 && <p className="soft">Ningún evento encaja. Prueba a pedirlo de otra forma.</p>}
        </div>

        {result ? (
          <ul className="rows compact" onClick={() => dialog.current?.close()}>
            {result.events.map((event) => <EventRow key={event.id} event={event} />)}
          </ul>
        ) : (
          !loading && (
            <ul className="suggestions">
              {SUGGESTIONS.map((s) => (
                <li key={s}><button type="button" onClick={() => void ask(s)}>{s}</button></li>
              ))}
            </ul>
          )
        )}
        <p className="fine">Respuestas generadas con Gemini a partir de la agenda. Pueden contener errores.</p>
      </div>
    </dialog>
  );
}
