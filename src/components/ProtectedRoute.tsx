import { Link, Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export function GuestRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/pontos-coleta" replace />;
  }

  return children;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user?.role !== "ADMIN") {
    return (
      <section className="access-denied" role="alert" aria-labelledby="access-denied-title">
        <p className="home-page__eyebrow">Acesso restrito</p>
        <h1 id="access-denied-title">Esta ação exige perfil ADMIN.</h1>
        <p>Você pode consultar o catálogo e os pontos de coleta com sua conta atual.</p>
        <Link to="/pontos-coleta">Voltar aos pontos de coleta</Link>
      </section>
    );
  }

  return children;
}
