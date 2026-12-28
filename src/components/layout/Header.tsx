"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AskDialog from "@/components/ask/AskDialog";
import Icon from "@/components/Icon";

const LINKS = [
  { href: "/events", label: "Agenda" },
  { href: "/calendario", label: "Calendario" },
  { href: "/mapa", label: "Mapa" },
];

/** Turns white over pages that open with artwork; see `.over` in globals.css. */
export default function Header() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const [asking, setAsking] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  const account = isLoading ? null : user ? (
    <Link href="/profile" title="Ir a mi perfil" className="account">{user.nombre}</Link>
  ) : (
    <Link href="/login">Entrar</Link>
  );

  function ask() {
    menu.current?.close();
    setAsking(true);
  }

  return (
    <header className="site-header">
      <a href="#contenido" className="skip">Saltar al contenido</a>
      <div className="wrap">
        {/* The home page already says Alisio in very large letters. */}
        <Link href="/" className="brand">{pathname === "/" ? "Tenerife" : "Alisio"}</Link>
        <nav aria-label="Principal">
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className="wide" aria-current={pathname === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
          <button type="button" className="wide" onClick={ask}>Preguntar</button>
          {account}
          <button type="button" className="narrow" onClick={() => menu.current?.showModal()} aria-label="Abrir menú">
            <Icon name="menu" />
          </button>
        </nav>
      </div>

      <dialog ref={menu} className="menu" aria-label="Menú">
        <button type="button" onClick={() => menu.current?.close()} aria-label="Cerrar menú" className="plain">
          <Icon name="close" />
        </button>
        <nav>
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => menu.current?.close()}>{label}</Link>
          ))}
          <button type="button" onClick={ask}>Preguntar</button>
        </nav>
      </dialog>

      {asking && <AskDialog onClose={() => setAsking(false)} />}
    </header>
  );
}
