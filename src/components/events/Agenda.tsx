"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CatalogueStatus from "@/components/events/CatalogueStatus";
import EventRow from "@/components/events/EventRow";
import Icon from "@/components/Icon";
import { useCatalogue } from "@/lib/catalogue";
import { lastDay, toDate } from "@/lib/eventDates";
import { isRunning, plain } from "@/lib/eventText";
import type { Event } from "@/types";

const PREVIEW = 14;

interface Filters {
  q: string;
  categoria: string;
  gratis: boolean;
  desde: string;
  hasta: string;
}

function matches(event: Event, { q, categoria, gratis, desde, hasta }: Filters): boolean {
  return (
    (!categoria || event.categoria.nombre === categoria) &&
    (!gratis || event.precio === 0) &&
    (!desde || lastDay(event) >= desde) &&
    (!hasta || event.fecha <= hasta) &&
    (!q || plain(`${event.titulo} ${event.descripcion} ${event.ubicacion} ${event.categoria.nombre}`).includes(plain(q)))
  );
}

function groupByMonth(events: Event[]): [string, Event[]][] {
  const groups = new Map<string, Event[]>();
  for (const event of events) {
    const label = isRunning(event)
      ? "En curso"
      : toDate(event.fecha).toLocaleDateString("es-ES", { month: "long", year: "numeric" });
    groups.set(label, [...(groups.get(label) ?? []), event]);
  }
  return [...groups];
}

/** `preview` is the short version on the home page. */
export default function Agenda({ preview = false }: { preview?: boolean }) {
  const { events, status } = useCatalogue();
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => ({
    q: params.get("q")?.trim() ?? "",
    categoria: params.get("categoria") ?? "",
    gratis: params.has("gratis"),
    desde: params.get("desde") ?? "",
    hasta: params.get("hasta") ?? "",
  }));

  const query = new URLSearchParams(
    Object.entries(filters).flatMap(([key, value]) => (value ? [[key, value === true ? "1" : value]] : []))
  ).toString();

  // Keep the address in step, so going back or sharing it keeps the filters.
  useEffect(() => {
    if (preview) return;
    const timer = setTimeout(() => {
      const next = query ? `?${query}` : window.location.pathname;
      if (window.location.search !== (query ? `?${query}` : "")) window.history.replaceState(null, "", next);
    }, 300);
    return () => clearTimeout(timer);
  }, [preview, query]);

  const update = (change: Partial<Filters>) => setFilters((current) => ({ ...current, ...change }));
  const categories = [...new Set(events.map((e) => e.categoria.nombre))].sort((a, b) => a.localeCompare(b, "es"));
  const found = events.filter((event) => matches(event, filters));
  const shown = preview ? found.slice(0, PREVIEW) : found;
  const ready = events.length > 0 || status === "live";

  return (
    <>
      <div className="section-head">
        {preview ? <h2>Agenda</h2> : <h1>Agenda</h1>}
        {ready && <span className="mono soft" role="status">{found.length} {found.length === 1 ? "evento" : "eventos"}</span>}
      </div>

      {!preview && (
        <div className="filters">
          <label className="search">
            <Icon name="search" />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Buscar un evento"
              aria-label="Buscar eventos"
            />
          </label>
          <label className="date">Desde
            <input type="date" value={filters.desde} max={filters.hasta || undefined} onChange={(e) => update({ desde: e.target.value })} />
          </label>
          <label className="date">Hasta
            <input type="date" value={filters.hasta} min={filters.desde || undefined} onChange={(e) => update({ hasta: e.target.value })} />
          </label>
        </div>
      )}

      {categories.length > 0 && (
        <div className="tabs" role="group" aria-label="Filtrar">
          {["", ...categories].map((name) => (
            <button key={name} type="button" aria-pressed={filters.categoria === name} onClick={() => update({ categoria: name })}>
              {name || "Todo"}
            </button>
          ))}
          <button type="button" className="end" aria-pressed={filters.gratis} onClick={() => update({ gratis: !filters.gratis })}>
            Solo gratis
          </button>
        </div>
      )}

      <CatalogueStatus />

      {groupByMonth(shown).map(([label, group]) => (
        <section key={label} className="month">
          <h3>{label}</h3>
          <ul className="rows">{group.map((event) => <EventRow key={event.id} event={event} />)}</ul>
        </section>
      ))}

      {ready && found.length === 0 && (
        <div className="empty">
          <p>No hay eventos con estos filtros.</p>
          <button
            type="button"
            className="button"
            onClick={() => setFilters({ q: "", categoria: "", gratis: false, desde: "", hasta: "" })}
          >
            Quitar filtros
          </button>
        </div>
      )}

      {preview && found.length > shown.length && (
        <Link className="button" href={`/events${query ? `?${query}` : ""}`}>Ver los {found.length} eventos</Link>
      )}
    </>
  );
}
