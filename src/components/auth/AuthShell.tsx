import Wind from "@/components/art/Wind";

export default function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main id="contenido" className="auth">
      <div className="auth-art"><Wind /></div>
      <div className="auth-form"><div><h1>{title}</h1>{children}</div></div>
    </main>
  );
}
