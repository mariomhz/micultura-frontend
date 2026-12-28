import { Suspense } from "react";
import Wind from "@/components/art/Wind";
import Agenda from "@/components/events/Agenda";
import Week from "@/components/events/Week";
import Icon from "@/components/Icon";

export default function Home() {
  return (
    <main id="contenido">
      <section className="over home-hero">
        <Wind />
        <div className="wrap">
          <h1>Alisio</h1>
          <div className="home-intro">
            <p>Conciertos, teatro, cine, arte y deporte en la isla, directamente de quienes los organizan.</p>
            <form action="/events" className="search" role="search">
              <Icon name="search" />
              <input type="search" name="q" placeholder="Buscar un evento" aria-label="Buscar un evento" autoComplete="off" />
              <button type="submit" aria-label="Buscar"><Icon name="right" /></button>
            </form>
          </div>
        </div>
      </section>
      <Week />
      <section className="wrap section">
        <Suspense><Agenda preview /></Suspense>
      </section>
    </main>
  );
}
