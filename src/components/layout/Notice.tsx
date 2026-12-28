import Wind from "@/components/art/Wind";

/** Full-screen message for missing pages and failures. */
export default function Notice({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <main id="contenido" className="over notice">
      <Wind />
      <div className="wrap">
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="actions">{children}</div>
      </div>
    </main>
  );
}
