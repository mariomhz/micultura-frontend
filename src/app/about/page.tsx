export const metadata = { title: "Sobre Alisio", description: "De dónde salen los eventos de Alisio y cómo se actualizan." };

const SOURCES = [
  { name: "Auditorio de Tenerife", url: "https://www.auditoriodetenerife.com/es/", text: "Música, ópera, danza y teatro." },
  { name: "TEA Tenerife Espacio de las Artes", url: "https://teatenerife.es/actividades", text: "Exposiciones, cine y actividades." },
  { name: "Teatro Leal", url: "https://www.teatroleal.es/programacion/", text: "Música, humor, teatro y danza en La Laguna." },
  { name: "Carnaval de Santa Cruz de Tenerife", url: "https://carnavaldetenerife.com/programa-carnaval/", text: "El programa oficial, acto por acto." },
  { name: "Ayuntamiento de Arona", url: "https://www.arona.org/Agenda", text: "Cultura, fiestas y deporte en el sur de la isla." },
  { name: "Ayuntamiento de La Orotava", url: "https://www.laorotava.es/es/agenda", text: "Fiestas, cuentos y espectáculos en el norte." },
  { name: "Cabildo de Tenerife", url: "https://datos.tenerife.es", text: "Pruebas deportivas abiertas al público. Datos abiertos con licencia CC BY." },
];

export default function AboutPage() {
  return (
    <main id="contenido" className="wrap page about">
      <h1>Sobre Alisio</h1>
      <p className="lead">
        Los alisios son los vientos que dan forma al clima de Tenerife. Alisio reúne en un solo sitio lo que ocurre en la isla.
      </p>
      <section>
        <h2>De dónde salen los eventos</h2>
        <ul className="rows">
          {SOURCES.map((s) => (
            <li key={s.name}>
              <a className="link" href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>
              <p className="soft">{s.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Antes de ir</h2>
        <p>
          La agenda se actualiza a diario, pero una fecha puede cambiar. Cada evento enlaza a su página oficial, que siempre
          tiene la última palabra. Si la organización no publica el precio, lo decimos en lugar de adivinarlo.
        </p>
        <p>Alisio no vende entradas ni está afiliado a estos espacios. Las imágenes son composiciones generadas para cada evento.</p>
      </section>
    </main>
  );
}
