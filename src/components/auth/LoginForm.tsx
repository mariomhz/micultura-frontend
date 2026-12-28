"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { login, type AuthError } from "@/services/auth";
import { useAuth } from "@/context/AuthContext";
import Field from "@/components/Field";

function safeNextPath(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || /^\/[/\\]/.test(raw)) return "/";
  return raw;
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Completa todos los campos");
      return;
    }

    setLoading(true);
    try {
      const res = await login({ email, password, rememberMe });
      auth.login(res.token, res.user);
      toast.success(`Hola, ${res.user.nombre}`);
      router.push(safeNextPath(searchParams.get("next")));
    } catch (err) {
      const authErr = err as AuthError;
      setError(authErr.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <p className="error" role="alert">{error}</p>}
      <Field id="email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field
        id="password"
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <label className="check">
        <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
        Recordarme
      </label>
      <button type="submit" className="button solid" disabled={loading} aria-busy={loading}>
        {loading ? "Entrando…" : "Entrar"}
      </button>
      <p>¿No tienes cuenta? <Link href="/register" className="link">Crear cuenta</Link></p>
    </form>
  );
}
