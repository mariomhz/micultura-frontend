"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getMe, type MeResponse } from "@/services/users";
import ProfileEditForm from "@/components/profile/ProfileEditForm";
import SavedEventsList from "@/components/profile/SavedEventsList";

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, logout, refreshSession } = useAuth();
  const [profile, setProfile] = useState<MeResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push("/login?next=/profile");
      return;
    }
    let cancelled = false;
    getMe()
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || "No se pudo cargar el perfil");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, router]);

  function handleUpdated(next: MeResponse) {
    setProfile(next);
    void refreshSession(); // name and email also live in the token
  }

  if (error) {
    return <main id="contenido" className="wrap page"><p className="error" role="alert">{error}</p></main>;
  }
  if (authLoading || loading || !profile) {
    return <main id="contenido" className="wrap page"><p className="soft">Cargando perfil…</p></main>;
  }

  return (
    <main id="contenido" className="wrap page">
      <div className="section-head">
        <h1>{profile.nombre}</h1>
        <button type="button" className="link" onClick={() => logout()}>Cerrar sesión</button>
      </div>
      <div className="profile">
        <section><h2>Eventos guardados</h2><SavedEventsList /></section>
        <section><h2>Mis datos</h2><ProfileEditForm profile={profile} onUpdated={handleUpdated} /></section>
      </div>
    </main>
  );
}
