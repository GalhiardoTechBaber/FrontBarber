import { useEffect, useState, type ReactNode } from "react";
import { useLocation, NavLink } from "react-router-dom";
import { Icon } from "../components/Icon";

import { BrandLogo } from "../features/barbearia/BrandLogo";

const items = [
  ["/estacao11/admin", "Dashboard", "dashboard"],
  ["/estacao11/admin/agenda", "Agenda", "agenda"],
  ["/estacao11/admin/agendamentos", "Agendamentos", "bookings"],
  ["/estacao11/admin/profissionais", "Profissionais", "team"],
  ["/estacao11/admin/servicos", "Serviços", "services"],
  ["/estacao11/admin/configuracoes", "Configurações", "settings"],
];
export function AdminShell({
  name,
  brand = <BrandLogo />,
  onSignOut,
  extraLinks = [],
  children,
}: {
  name: string;
  brand?: ReactNode;
  onSignOut: () => void;
  extraLinks?: string[][];
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-content">
        Pular para o conteúdo
      </a>
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          {brand}
          <button
            className="icon-button"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="admin-nav admin-account"
            onClick={() => setOpen(!open)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
          >
            <Icon name="menu" />
          </button>
        </div>
        <nav id="admin-nav" className={open ? "open" : ""} aria-label="Painel administrativo">
          {[...items, ...extraLinks].map(([to, label, icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/estacao11/admin"}
              onClick={() => setOpen(false)}
            >
              <img className="icon" src={`/assets/admin-${icon}.svg`} alt="" />
              {label}
            </NavLink>
          ))}
        </nav>
        <footer id="admin-account" className={`admin-account ${open ? "open" : ""}`}>
          <div className="admin-account-profile">
            <strong>{name}</strong>
            <span>Administrador</span>
          </div>
          <button className="admin-sign-out" type="button" onClick={onSignOut}>
            <Icon name="log-out" />
            Sair
          </button>
        </footer>
      </aside>
      <main id="admin-content" tabIndex={-1} className="admin-content">
        {children}
      </main>
    </div>
  );
}
