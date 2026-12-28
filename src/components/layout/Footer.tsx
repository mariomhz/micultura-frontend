import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <strong>Alisio</strong>
        <div>
          <nav aria-label="Pie de página">
            <Link href="/events">Agenda</Link>
            <Link href="/calendario">Calendario</Link>
            <Link href="/mapa">Mapa</Link>
            <Link href="/about">Sobre Alisio</Link>
          </nav>
          <p>
            Eventos publicados por Auditorio de Tenerife, TEA Tenerife Espacio de las Artes y el Cabildo de
            Tenerife (datos abiertos, CC BY). Confirma siempre en la página oficial antes de ir.
          </p>
        </div>
      </div>
    </footer>
  );
}
