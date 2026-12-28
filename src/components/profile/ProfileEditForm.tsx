"use client";

import { useState } from "react";
import { toast } from "sonner";
import Field from "@/components/Field";
import { updateMe, type MeResponse } from "@/services/users";

interface Props {
  profile: MeResponse;
  onUpdated: (next: MeResponse) => void;
}

/**
 * The user's data, editable in place. The password change is its own block (collapsed by
 * default) so casual edits to name/email don't ask for the current password.
 */
export default function ProfileEditForm({ profile, onUpdated }: Props) {
  const [editing, setEditing] = useState(false);
  const [nombre, setNombre] = useState(profile.nombre);
  const [email, setEmail] = useState(profile.email);
  const [showPwd, setShowPwd] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  function reset() {
    setNombre(profile.nombre);
    setEmail(profile.email);
    setShowPwd(false);
    setCurrentPassword("");
    setNewPassword("");
    setEditing(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;

    const payload: Record<string, string> = {};
    if (nombre.trim() && nombre.trim() !== profile.nombre) {
      payload.nombre = nombre.trim();
    }
    if (email.trim() && email.trim().toLowerCase() !== profile.email.toLowerCase()) {
      payload.email = email.trim();
    }
    if (showPwd) {
      if (!currentPassword || !newPassword) {
        toast.error("Indica tu contraseña actual y la nueva");
        return;
      }
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }

    if (Object.keys(payload).length === 0) {
      toast.info("Nada que actualizar");
      setEditing(false);
      return;
    }

    setSaving(true);
    try {
      const next = await updateMe(payload);
      onUpdated(next);
      toast.success("Perfil actualizado");
      reset();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "No se pudo guardar";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    return (
      <>
        <dl>
          <div><dt>Nombre</dt><dd>{profile.nombre}</dd></div>
          <div><dt>Email</dt><dd>{profile.email}</dd></div>
          <div>
            <dt>Desde</dt>
            <dd>{new Date(profile.createdAt).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</dd>
          </div>
        </dl>
        <button type="button" className="button" onClick={() => setEditing(true)}>Editar perfil</button>
      </>
    );
  }

  return (
    <form onSubmit={handleSave}>
      <Field id="nombre" label="Nombre" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} disabled={saving} maxLength={120} />
      <Field id="email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={saving} />
      {showPwd && (
        <>
          <Field
            id="current"
            label="Contraseña actual"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            disabled={saving}
          />
          <Field
            id="new"
            label="Nueva contraseña"
            type="password"
            autoComplete="new-password"
            hint="Mínimo 8 caracteres."
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={saving}
          />
        </>
      )}
      <button
        type="button"
        className="link"
        onClick={() => {
          setShowPwd(!showPwd);
          setCurrentPassword("");
          setNewPassword("");
        }}
      >
        {showPwd ? "No cambiar la contraseña" : "Cambiar contraseña"}
      </button>
      <div className="actions">
        <button type="submit" className="button solid" disabled={saving}>{saving ? "Guardando…" : "Guardar cambios"}</button>
        <button type="button" className="button" onClick={reset} disabled={saving}>Cancelar</button>
      </div>
    </form>
  );
}
