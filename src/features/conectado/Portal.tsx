import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
  type RouteObject,
} from "react-router-dom";
import { Acesso } from "./Acesso";
import { Agenda } from "./Agenda";
import { Configuracoes, Profissionais, Servicos } from "./Cadastros";
import { Dashboard, Financeiro } from "./Financeiro";
import { Campo, Espera, Formulario, valor } from "./Formulario";
import {
  consultar,
  raiz,
  restaurarSessoes,
  sair,
  temSessao,
  useConsulta,
  type Ficha,
} from "./loja";
import { ReservaPublica, type Catalogo } from "../agenda/AgendaConectada";
import { InicioBarbearia } from "../barbearia/LandingPage";
import { BrandLogo } from "../barbearia/BrandLogo";
import { Icon } from "../../components/Icon";
import { AdminShell } from "../../layouts/AdminLayout";
import { PageHeading, Panel } from "../../components/FrontUI";

type Loja = Catalogo & {
  slug?: string;
  endereco?: string;
  telefone?: string;
  cor_primaria: string;
};
type Contexto = { catalogo: Loja; gestor?: boolean; profissional_id?: string };
const contexto = () => useOutletContext<Contexto>();

function LogoLoja({ loja }: { loja?: Loja }) {
  return loja && /esta[cç][aã]o[\s-]*11/i.test(loja.slug || loja.nome)
    ? <BrandLogo to={raiz} />
    : <Link to={raiz}><strong>{loja?.nome || "Barbearia"}</strong></Link>;
}

const navegacaoLoja = [
  { to: raiz, label: "Início", icon: "house" },
  { to: raiz + "/agendar", label: "Agendar", icon: "calendar-plus" },
  { to: raiz + "/meus-agendamentos", label: "Meus agendamentos", icon: "calendar-days" },
] as const;

function Moldura() {
  const { pathname } = useLocation(),
    nav = useNavigate(),
    [, refresh] = useState(0);
  useEffect(() => {
    const fn = () => refresh((x) => x + 1);
    window.addEventListener("sessao-loja", fn);
    return () => window.removeEventListener("sessao-loja", fn);
  }, []);
  const [sessaoPronta, setSessaoPronta] = useState(false);
  const [erroSessao, setErroSessao] = useState("");
  useEffect(() => {
    const ac = new AbortController();
    restaurarSessoes(ac.signal)
      .then(() => { if (!ac.signal.aborted) setSessaoPronta(true); })
      .catch(e => { if (!ac.signal.aborted) setErroSessao(e.message); });
    return () => ac.abort();
  }, []);
  const [catalogVersion, setCatalogVersion] = useState(0);
  useEffect(() => {
    const fn = () => setCatalogVersion((v) => v + 1);
    window.addEventListener("catalogo-alterado", fn);
    return () => window.removeEventListener("catalogo-alterado", fn);
  }, []);
  const { data, erro } = useConsulta<Loja>(
    "/catalogo",
    undefined,
    catalogVersion,
  );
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
  if (/\/admin(\/|$)/.test(pathname) && temSessao("equipe") && data && !pathname.endsWith("/entrar")) {
    return <Outlet key={pathname} context={{ catalogo: data }} />;
  }
  const acesso = /\/(entrar|criar-conta|recuperar-senha)(\/|$)/.test(pathname);
  const reserva = /\/agendar(\/|$)/.test(pathname);
  return (
    <>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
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
                  className={({ isActive }) => isActive ? "nav-link nav-link--active" : "nav-link"}
                >
                  <Icon name={icon} />
                  {label}
                </NavLink>
              ))}
            </div>
            {papel === "cliente" && temSessao("cliente") && <Link to={raiz + "/alterar-senha"}>Alterar senha</Link>}
            {temSessao(papel) && (
              <button
                className="nav-sign-out"
                type="button"
                onClick={async () => {
                  try { await sair(papel); } catch { window.alert("Falha ao sair. Tente novamente."); return; }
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
        {data ? <Outlet key={pathname} context={{ catalogo: data }} /> : (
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
function Protegida({ equipe = false }: { equipe?: boolean }) {
  const ctx = contexto();
  if (!temSessao(equipe ? "equipe" : "cliente"))
    return <Acesso modo="entrar" papel={equipe ? "equipe" : "cliente"} />;
  return equipe ? <AreaEquipe {...ctx} /> : <Outlet context={ctx} />;
}
function AreaEquipe({ catalogo }: Contexto) {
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
    if (!gestor) return <main className="page-container flow-page">
      <Panel><p role="alert">Esta área exige uma conta de gestor.</p><Link to="/profissional">Voltar à minha agenda</Link></Panel>
    </main>;
    return <AdminShell
      name={data.nome || "Gestão"}
      brand={<LogoLoja loja={catalogo} />}
      extraLinks={[
        [raiz + "/admin/bloqueios", "Bloqueios", "agenda"],
        [raiz + "/admin/alterar-senha", "Alterar senha", "settings"],
        [raiz + "/admin/comissoes", "Comissões", "dashboard"],
      ]}
      onSignOut={async () => {
        try { await sair("equipe"); } catch { window.alert("Falha ao sair. Tente novamente."); return; }
        nav(raiz + "/admin/entrar");
      }}
    >
      <div className="admin-stack portal-loja">{outlet}</div>
    </AdminShell>;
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
function AlterarSenhaCliente() {
  const { data, erro } = useConsulta<{ usa_google: boolean }>("/clientes/me", "cliente");
  if (!data) return <Espera erro={erro} />;
  if (!data.usa_google) return <Acesso modo="alterar" />;
  return <Panel>
    <h1>Senha da conta Google</h1>
    <p>Você entra nesta barbearia com o Google. A senha é gerenciada na sua Conta Google.</p>
    <a href="https://myaccount.google.com/security">Abrir segurança da Conta Google</a>
  </Panel>;
}
function Reserva() {
  const { catalogo } = contexto();
  if (!temSessao("cliente")) return <Acesso modo="entrar" voltarParaAgenda />;
  return (
    <div className="page-container flow-page">
      <PageHeading title="Agendar horário" />
      <ReservaPublica catalogo={catalogo} />
    </div>
  );
}
function Inicio() {
  const { catalogo } = contexto();
  return temSessao("cliente") ? (
    <InicioCliente catalogo={catalogo} />
  ) : (
    <Vitrine catalogo={catalogo} />
  );
}
function InicioCliente({ catalogo }: { catalogo: Loja }) {
  const perfil = useConsulta<{ nome: string }>("/clientes/me", "cliente"),
    historico = useConsulta<Ficha[]>("/clientes/me/agendamentos", "cliente");
  if (!perfil.data || !historico.data)
    return <Espera erro={perfil.erro || historico.erro} />;
  const proxima = historico.data
    .filter((x) => x.status === "confirmado" && Date.parse(x.fim) > Date.now())
    .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))[0];
  return (
    <Vitrine catalogo={catalogo} nome={perfil.data.nome} proxima={proxima} />
  );
}
function Vitrine({
  catalogo: c,
  nome,
  proxima: p,
}: {
  catalogo: Loja;
  nome?: string;
  proxima?: Ficha;
}) {
  const next = p
    ? {
        id: p.id,
        date: new Date(p.inicio).toLocaleDateString("sv-SE", {
          timeZone: c.fuso,
        }),
        time: new Date(p.inicio).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: c.fuso,
        }),
        professionalName: p.profissional,
        status: "Confirmado" as const,
        service: {
          title: p.servicos.map((s) => s.nome).join(" + "),
          duration: (Date.parse(p.fim) - Date.parse(p.inicio)) / 60000,
          price: Number(p.total_centavos) / 100,
        },
      }
    : undefined;
  return (
    <InicioBarbearia
      next={next}
      data={{
        settings: { name: c.nome, address: c.endereco || "" },
        profile: nome ? { name: nome } : null,
        services: c.servicos.map((s) => ({
          id: s.id,
          title: s.nome,
          description: s.descricao || "",
          price: s.preco_centavos / 100,
          duration: s.duracao_minutos,
        })),
      }}
    />
  );
}
function Lista({
  modo,
  cliente = false,
}: {
  modo: "dia" | "lista" | "detalhe" | "novo" | "remarcar" | "cancelar";
  cliente?: boolean;
}) {
  const { catalogo, gestor } = contexto();
  return (
    <Agenda
      modo={modo}
      papel={cliente ? "cliente" : "equipe"}
      catalogo={catalogo}
      gestor={gestor}
    />
  );
}
function Rel({ taxas = false }: { taxas?: boolean }) {
  const { catalogo, gestor } = contexto();
  return <Financeiro fuso={catalogo.fuso} gestor={!!gestor} taxas={taxas} />;
}
function Painel() {
  return <Dashboard fuso={contexto().catalogo.fuso} />;
}
function Bloqueios() {
  const { catalogo, gestor, profissional_id } = contexto(),
    [v, setV] = useState(0);
  const { data, erro } = useConsulta<
    {
      id: string;
      motivo: string;
      inicio: string;
      fim: string;
      profissional_id: string;
    }[]
  >("/gestao/bloqueios", "equipe", v);
  return (
    <>
      <PageHeading title="Bloqueios de agenda" />
      <Formulario
        botao="Bloquear horário"
        enviar={async (f) => {
          await consultar("/gestao/bloqueios", "equipe", "POST", {
            profissionalId: gestor ? valor(f, "pro") : profissional_id,
            inicio: new Date(valor(f, "inicio")).toISOString(),
            fim: new Date(valor(f, "fim")).toISOString(),
            motivo: valor(f, "motivo"),
          });
          setV((n) => n + 1);
        }}
      >
        {gestor && (
          <label>
            Profissional
            <select name="pro" required>
              {catalogo.profissionais.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </label>
        )}
        <Campo
          nome="inicio"
          titulo="Início (hora do dispositivo)"
          tipo="datetime-local"
        />
        <Campo
          nome="fim"
          titulo="Fim (hora do dispositivo)"
          tipo="datetime-local"
        />
        <Campo nome="motivo" titulo="Motivo" />
      </Formulario>
      {!data ? (
        <Espera erro={erro} />
      ) : data.length ? (
        data.map((b) => (
          <Panel className="setup-panel" key={b.id}>
            <h2>{b.motivo}</h2>
            <p>
              {
                catalogo.profissionais.find((p) => p.id === b.profissional_id)
                  ?.nome
              }
            </p>
            <p>
              {new Date(b.inicio).toLocaleString("pt-BR")} –{" "}
              {new Date(b.fim).toLocaleString("pt-BR")}
            </p>
            <Formulario
              botao="Liberar horário"
              enviar={async () => {
                await consultar(
                  "/gestao/bloqueios/" + b.id,
                  "equipe",
                  "DELETE",
                );
                setV((n) => n + 1);
              }}
            />
          </Panel>
        ))
      ) : (
        <p>Nenhum bloqueio ativo.</p>
      )}
    </>
  );
}
const publicas: RouteObject[] = [
  { path: "agendar/:step?", element: <Reserva /> },
  { path: "entrar", element: <Acesso modo="entrar" /> },
  { path: "criar-conta", element: <Acesso modo="cadastro" /> },
  { path: "confirmar-email", element: <Acesso modo="confirmar" /> },
  { path: "reenviar-confirmacao", element: <Acesso modo="reenviar" /> },
  { path: "recuperar-senha", element: <Acesso modo="recuperar" /> },
  { path: "recuperar-senha/nova", element: <Acesso modo="redefinir" /> },
  { path: "admin/entrar", element: <Acesso modo="entrar" papel="equipe" /> },
  {
    element: <Protegida />,
    children: [
      { path: "alterar-senha", element: <AlterarSenhaCliente /> },
      { path: "meus-agendamentos", element: <Lista cliente modo="lista" /> },
      {
        path: "meus-agendamentos/:id",
        element: <Lista cliente modo="detalhe" />,
      },
      ...(["cancelar", "remarcar"] as const).map((m) => ({
        path: "meus-agendamentos/:id/" + m,
        element: <Lista cliente modo={m} />,
      })),
    ],
  },
  {
    element: <Protegida equipe />,
    children: [
      { path: "profissional/alterar-senha", element: <Acesso modo="alterar" papel="equipe" /> },
      { path: "admin/alterar-senha", element: <Acesso modo="alterar" papel="equipe" /> },
      { path: "profissional", element: <Lista modo="dia" /> },
      { path: "profissional/agendamentos", element: <Lista modo="lista" /> },
      {
        path: "profissional/agendamentos/:id",
        element: <Lista modo="detalhe" />,
      },
      ...(["cancelar", "remarcar"] as const).map((m) => ({
        path: "profissional/agendamentos/:id/" + m,
        element: <Lista modo={m} />,
      })),
      { path: "profissional/resultados", element: <Rel /> },
      { path: "profissional/bloqueios", element: <Bloqueios /> },
      { path: "admin", element: <Painel /> },
      { path: "admin/configuracoes/inicio", element: <Painel /> },
      { path: "admin/agenda", element: <Lista modo="dia" /> },
      { path: "admin/agenda/novo", element: <Lista modo="novo" /> },
      { path: "admin/agendamentos", element: <Lista modo="lista" /> },
      { path: "admin/agendamentos/:id", element: <Lista modo="detalhe" /> },
      ...(["cancelar", "remarcar"] as const).map((m) => ({
        path: "admin/agendamentos/:id/" + m,
        element: <Lista modo={m} />,
      })),
      { path: "admin/bloqueios", element: <Bloqueios /> },
      { path: "admin/servicos", element: <Servicos /> },
      { path: "admin/servicos/novo", element: <Servicos editor /> },
      { path: "admin/servicos/:id", element: <Servicos editor /> },
      { path: "admin/profissionais", element: <Profissionais /> },
      { path: "admin/profissionais/novo", element: <Profissionais editor /> },
      { path: "admin/profissionais/:id", element: <Profissionais editor /> },
      { path: "admin/configuracoes", element: <Configuracoes /> },
      {
        path: "admin/configuracoes/horarios",
        element: <Configuracoes horarios />,
      },
      { path: "admin/comissoes", element: <Rel /> },
      { path: "admin/comissoes/taxas", element: <Rel taxas /> },
      { path: "admin/comissoes/taxas/:id", element: <Rel taxas /> },
    ],
  },
  {
    path: "*",
    element: (
      <>
        <h1>Página não encontrada</h1>
        <Link to={raiz}>Voltar à loja</Link>
      </>
    ),
  },
];
export const rotasConectadas: RouteObject[] = [
  { path: "/", element: <Moldura />, children: publicas },
  {
    path: raiz,
    element: <Moldura />,
    children: [{ index: true, element: <Inicio /> }, ...publicas],
  },
];
