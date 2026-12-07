import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const links = [
  { to: "/", label: "Início" },
  { to: "/pontos-coleta", label: "Pontos de coleta" },
  { to: "/materiais", label: "Materiais" },
  { to: "/solicitacoes", label: "Solicitações de coleta" },
];

export default function Layout() {
  const { isAuthenticated, user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate("/", { replace: true });
  }

  return (
    <div className="layout">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="layout-header">
        <span className="layout-brand">Coleta Seletiva</span>
        <nav aria-label="Navegação principal">
          <ul className="layout-nav">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.to === "/"}>
                  {link.label}
                </NavLink>
              </li>
            ))}
            {isAuthenticated ? (
              <>
                <li className="layout-session" aria-label="Sessão autenticada">
                  <span className="layout-session__name">{user?.nome ?? "Conta autenticada"}</span>
                  {user?.role && <small className="layout-session__role">{user.role}</small>}
                </li>
                <li>
                  <button className="layout-logout" type="button" onClick={handleLogout}>
                    Sair
                  </button>
                </li>
              </>
            ) : (
              <>
                <li><NavLink to="/login">Entrar</NavLink></li>
                <li><NavLink to="/cadastro">Criar conta</NavLink></li>
              </>
            )}
          </ul>
        </nav>
      </header>

      <main id="conteudo" className="layout-main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="layout-footer">
        <small>Coleta Seletiva — projeto acadêmico</small>
      </footer>
    </div>
  );
}
