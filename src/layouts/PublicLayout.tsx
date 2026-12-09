import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useDemo } from "../app/demo";
import { BrandLogo } from "../features/barbearia/BrandLogo";
import { Icon } from "../components/Icon";

const links = [
  { to: "/estacao11", label: "Início", icon: "house" },
  { to: "/estacao11/agendar", label: "Agendar", icon: "calendar-plus" },
  {
    to: "/estacao11/meus-agendamentos",
    label: "Meus agendamentos",
    icon: "calendar-days",
  },
] as const;

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { data, update, scenario } = useDemo();
  const menuButton = useRef<HTMLButtonElement>(null);
  const path =
    location.pathname.slice("/estacao11".length).replace(/\/$/, "") || "/";
  const simple = /^\/(profissional|admin\/entrar)(\/|$)/.test(path);
  const worker = path.startsWith("/profissional");
  const access = /^\/(entrar|criar-conta)(\/|$)/.test(path);
  const profile = data.profile;
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [path]);
  useEffect(() => {
    function closeMenu(event: KeyboardEvent) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener("keydown", closeMenu);
    return () => document.removeEventListener("keydown", closeMenu);
  }, [menuOpen]);
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <header className="site-header">
        <div
          className={`header-inner page-container ${worker ? "worker-container" : ""}`}
        >
          <BrandLogo />
          {worker && data.worker && path.endsWith("/resultados") && (
            <button
              className="button button--secondary compact-button push-right"
              onClick={() => {
                update((current) => ({ ...current, worker: null }));
                navigate("/estacao11/profissional");
              }}
            >
              Sair
            </button>
          )}
          {!simple && (
            <>
              <button
                ref={menuButton}
                className="icon-button menu-toggle"
                aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={menuOpen}
                aria-controls="navegacao"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <Icon name="menu" />
              </button>
              <nav
                id="navegacao"
                className={`navigation ${menuOpen ? "navigation--open" : ""}`}
                aria-label="Navegação principal"
              >
                {!access && profile ? (
                  <>
                    <div className="nav-destinations">
                      {links.map((link) => (
                        <NavLink
                          key={link.to}
                          to={link.to}
                          end={link.to === "/estacao11"}
                          onClick={() => setMenuOpen(false)}
                          className={({ isActive }) =>
                            `nav-link ${isActive ? "nav-link--active" : ""}`
                          }
                        >
                          <Icon name={link.icon} />
                          {link.label}
                        </NavLink>
                      ))}
                    </div>
                    <div className="nav-account">
                      <span className="nav-account-name" title={profile.name}>
                        {profile.name}
                      </span>
                      <button
                        className="nav-sign-out"
                        type="button"
                        aria-label="Sair da conta"
                        onClick={() => {
                          update((current) => ({ ...current, profile: null }));
                          navigate("/estacao11/entrar");
                        }}
                      >
                        <Icon name="log-out" />
                        Sair
                      </button>
                    </div>
                  </>
                ) : (
                  [
                    ["/estacao11/entrar", "Entrar"],
                    ["/estacao11/criar-conta", "Criar conta"],
                  ].map(([to, label]) => (
                    <NavLink
                      key={to}
                      to={to}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? "nav-link--active" : ""}`
                      }
                    >
                      <img
                        className="icon"
                        src={
                          location.pathname === to
                            ? "/assets/user-active.svg"
                            : "/assets/user.svg"
                        }
                        alt=""
                      />
                      {label}
                    </NavLink>
                  ))
                )}
                <div className="mobile-access">
                  <Link to="/estacao11/admin">Acesso da equipe</Link>
                  <Link to="/estacao11/profissional">Área do profissional</Link>
                </div>
              </nav>
            </>
          )}
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <Outlet />
      </main>
      {scenario && path !== "/demonstracao" && <footer className="page-container public-footer"><Link to="/estacao11/demonstracao">Voltar aos cenários</Link></footer>}
      {path === "/" && (
        <footer className="page-container public-footer">
          <Link to="/estacao11/demonstracao">Cenários de demonstração</Link>
          <Link to="/estacao11/admin">Acesso da equipe</Link>
          <Link to="/estacao11/profissional">Área do profissional</Link>
        </footer>
      )}
    </>
  );
}
