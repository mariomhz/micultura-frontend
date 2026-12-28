"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { validateRegisterForm, type RegisterFormErrors } from "@/lib/validators";
import { register, type AuthError } from "@/services/auth";
import Field from "@/components/Field";

export default function RegisterForm() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");

    const validation = validateRegisterForm({ nombre, email, password, confirm });
    setErrors(validation);

    if (Object.keys(validation).length > 0) return;

    setLoading(true);
    try {
      await register({ nombre, email, password });
      toast.success("Cuenta creada. Inicia sesión para continuar.");
      router.push("/login");
    } catch (err) {
      const authErr = err as AuthError;
      setServerError(authErr.message || "Error al registrar. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && <p className="error" role="alert">{serverError}</p>}
      <Field id="nombre" label="Nombre" autoComplete="name" value={nombre} error={errors.nombre} onChange={(e) => setNombre(e.target.value)} />
      <Field id="email" label="Email" type="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
      <Field
        id="password"
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        hint="Mínimo 8 caracteres."
        value={password}
        error={errors.password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Field
        id="confirm"
        label="Repetir contraseña"
        type="password"
        autoComplete="new-password"
        value={confirm}
        error={errors.confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />
      <button type="submit" className="button solid" disabled={loading} aria-busy={loading}>
        {loading ? "Creando cuenta…" : "Crear cuenta"}
      </button>
      <p>¿Ya tienes cuenta? <Link href="/login" className="link">Entrar</Link></p>
    </form>
  );
}
