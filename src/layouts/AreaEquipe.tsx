import { useLocation, Link, useNavigate, Outlet } from "react-router-dom";
import { raiz } from "../app/loja";
import { type Contexto } from "../app/useLoja";
import { Espera } from "../components/Espera";
import { Panel } from "../components/FrontUI";
import { sair } from "../features/auth/useSessao";
import { LogoLoja } from "../features/barbearia/LogoLoja";

import { useConsulta } from "../lib/useConsulta";
import { AdminShell } from "./AdminShell";

export function AreaEquipe({ catalogo }: Contexto) {
  const { data, erro } = useConsulta<{
    papel: string;
    profissional_id: string;
    nome?: string;
  }>("/gestao/me", "equipe");
  const { pathname } = useLocation();
  const nav = useNavigate();
  if (!data) return <Espera erro={erro} />;
  const gestor = data.papel === "gestor";
  const outlet = <Outlet context={{ catalogo, gestor, profissional_id: data.profissional_id }} />;
  if (/\/admin(\/|$)/.test(pathname)) {
    if (!gestor)
      return (
        <main className="page-container flow-page">
          <Panel>
            <p role="alert">Esta área exige uma conta de gestor.</p>
            <Link to="/profissional">Voltar à minha agenda</Link>
          </Panel>
        </main>
      );
    return (
      <AdminShell
        name={data.nome || "Gestão"}
        brand={<LogoLoja loja={catalogo} />}
        extraLinks={[
          [raiz + "/admin/bloqueios", "Bloqueios", "agenda"],
          [raiz + "/admin/alterar-senha", "Alterar senha", "settings"],
          [raiz + "/admin/comissoes", "Comissões", "dashboard"],
        ]}
        onSignOut={async () => {
          try {
            await sair("equipe");
          } catch {
            window.alert("Falha ao sair. Tente novamente.");
            return;
          }
          nav(raiz + "/admin/entrar");
        }}
      >
        <div className="admin-stack portal-loja">{outlet}</div>
      </AdminShell>
    );
  }
  return (
    <div className="admin-stack">
      <nav className="filter-row" aria-label="Equipe">
        <Link to="/profissional">Minha agenda</Link>
        <Link to={raiz + "/profissional/alterar-senha"}>Alterar senha</Link>
        <Link to={raiz + "/profissional/resultados"}>Meus resultados</Link>
        <Link to={raiz + "/profissional/bloqueios"}>Bloqueios</Link>
      </nav>
      {outlet}
    </div>
  );
}
