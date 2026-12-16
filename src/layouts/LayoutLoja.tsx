import { useEffect, useRef, useState } from "react";
import { useLocation, Link, useNavigate, NavLink, Outlet } from "react-router-dom";
import { raiz } from "../app/loja";
import { Espera } from "../components/Espera";
import { Icon } from "../components/Icon";

import { temSessao } from "../features/auth/sessao";
import { sair, useSessao } from "../features/auth/useSessao";
import { LogoLoja } from "../features/barbearia/LogoLoja";
import { useCatalogo } from "../features/catalogo/useCatalogo";

const navegacaoLoja = [
  { to: raiz, label: "Início", icon: "house" },
  { to: raiz + "/agendar", label: "Agendar", icon: "calendar-plus" },
  { to: raiz + "/meus-agendamentos", label: "Meus agendamentos", icon: "calendar-days" },
] as const;
export function LayoutLoja() {
  const { pathname } = useLocation(),
    nav = useNavigate();
  const { sessaoPronta, erroSessao } = useSessao();
  const { data, erro } = useCatalogo();
  const equipe = /\/(admin|profissional)(\/|$)/.test(pathname),
    papel = equipe ? "equipe" : "cliente";
  const inicio = pathname.replace(/\/$/, "") === raiz;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  if (!sessaoPronta) return <Espera erro={erroSessao} />;
  if (
    /\/admin(\/|$)/.test(pathname) &&
    temSessao("equipe") &&
    data &&
    !pathname.endsWith("/entrar")
  ) {
    return <Outlet key={pathname} context={{ catalogo: data }} />;
  }
  const acesso = /\/(entrar|criar-conta|recuperar-senha)(\/|$)/.test(pathname);
  const reserva = /\/agendar(\/|$)/.test(pathname);
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header
        className="site-header"
        style={data ? { borderTop: "3px solid " + data.cor_primaria } : undefined}
        onKeyDown={(event) => {
          if (event.key === "Escape" && menuOpen) {
            setMenuOpen(false);
            menuButton.current?.focus();
          }
        }}
      >
        <div className="header-inner page-container">
          <LogoLoja loja={data} />
          <button
            ref={menuButton}
            type="button"
            className="icon-button menu-toggle"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            aria-controls="navegacao-loja"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name="menu" />
          </button>
          <nav
            id="navegacao-loja"
            className={menuOpen ? "navigation navigation--open" : "navigation"}
            aria-label="Navegação principal"
          >
            <div className="nav-destinations">
              {navegacaoLoja.map(({ to, label, icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === raiz}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    isActive ? "nav-link nav-link--active" : "nav-link"
                  }
                >
                  <Icon name={icon} />
                  {label}
                </NavLink>
              ))}
            </div>
            {papel === "cliente" && temSessao("cliente") && (
              <Link to={raiz + "/alterar-senha"}>Alterar senha</Link>
            )}
            {temSessao(papel) && (
              <button
                className="nav-sign-out"
                type="button"
                onClick={async () => {
                  try {
                    await sair(papel);
                  } catch {
                    window.alert("Falha ao sair. Tente novamente.");
                    return;
                  }
                  setMenuOpen(false);
                  nav(equipe ? "/profissional" : raiz);
                }}
              >
                <Icon name="log-out" />
                Sair
              </button>
            )}
          </nav>
        </div>
      </header>
      <main
        id="conteudo"
        tabIndex={-1}
        className={inicio || acesso || reserva ? undefined : "page-container flow-page portal-loja"}
      >
        {data ? (
          <Outlet key={pathname} context={{ catalogo: data }} />
        ) : (
          <div className={inicio ? "page-container flow-page" : undefined}>
            <Espera erro={erro} />
          </div>
        )}
      </main>
      <footer className="page-container public-footer">
        <Link to={raiz + "/admin"}>Acesso da equipe</Link>
        <Link to="/profissional">Área do profissional</Link>
      </footer>
    </>
  );
}
