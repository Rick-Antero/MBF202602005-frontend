import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/", label: "Início" },
  { to: "/pontos-coleta", label: "Pontos de coleta" },
  { to: "/materiais", label: "Materiais" },
  { to: "/solicitacoes", label: "Solicitações de coleta" },
];

export default function Layout() {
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
