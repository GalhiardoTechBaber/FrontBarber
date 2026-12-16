import { Link, type RouteObject } from "react-router-dom";
import { Agenda } from "../features/agenda/Agenda";
import { Reserva } from "../features/agendamento/Reserva";
import { Acesso } from "../features/auth/Acesso";
import { AlterarSenhaCliente } from "../features/auth/AlterarSenhaCliente";
import { Protegida } from "../features/auth/Protegida";
import { Bloqueios } from "../features/bloqueios/Bloqueios";
import { Inicio } from "../features/catalogo/Inicio";
import { Configuracoes } from "../features/configuracoes/Configuracoes";
import { Financeiro } from "../features/financeiro/Financeiro";
import { Dashboard } from "../features/painel/Dashboard";
import { Profissionais } from "../features/profissionais/Profissionais";
import { Servicos } from "../features/servicos/Servicos";
import { LayoutLoja } from "../layouts/LayoutLoja";
import { raiz } from "./loja";

const rotasDaLoja: RouteObject[] = [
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
      { path: "meus-agendamentos", element: <Agenda cliente modo="lista" /> },
      {
        path: "meus-agendamentos/:id",
        element: <Agenda cliente modo="detalhe" />,
      },
      ...(["cancelar", "remarcar"] as const).map((m) => ({
        path: "meus-agendamentos/:id/" + m,
        element: <Agenda cliente modo={m} />,
      })),
    ],
  },
  {
    element: <Protegida equipe />,
    children: [
      { path: "profissional/alterar-senha", element: <Acesso modo="alterar" papel="equipe" /> },
      { path: "admin/alterar-senha", element: <Acesso modo="alterar" papel="equipe" /> },
      { path: "profissional", element: <Agenda modo="dia" /> },
      { path: "profissional/agendamentos", element: <Agenda modo="lista" /> },
      {
        path: "profissional/agendamentos/:id",
        element: <Agenda modo="detalhe" />,
      },
      ...(["cancelar", "remarcar"] as const).map((m) => ({
        path: "profissional/agendamentos/:id/" + m,
        element: <Agenda modo={m} />,
      })),
      { path: "profissional/resultados", element: <Financeiro /> },
      { path: "profissional/bloqueios", element: <Bloqueios /> },
      { path: "admin", element: <Dashboard /> },
      { path: "admin/configuracoes/inicio", element: <Dashboard /> },
      { path: "admin/agenda", element: <Agenda modo="dia" /> },
      { path: "admin/agenda/novo", element: <Agenda modo="novo" /> },
      { path: "admin/agendamentos", element: <Agenda modo="lista" /> },
      { path: "admin/agendamentos/:id", element: <Agenda modo="detalhe" /> },
      ...(["cancelar", "remarcar"] as const).map((m) => ({
        path: "admin/agendamentos/:id/" + m,
        element: <Agenda modo={m} />,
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
      { path: "admin/comissoes", element: <Financeiro /> },
      { path: "admin/comissoes/taxas", element: <Financeiro taxas /> },
      { path: "admin/comissoes/taxas/:id", element: <Financeiro taxas /> },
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
  { path: "/", element: <LayoutLoja />, children: rotasDaLoja },
  {
    path: raiz,
    element: <LayoutLoja />,
    children: [{ index: true, element: <Inicio /> }, ...rotasDaLoja],
  },
];
