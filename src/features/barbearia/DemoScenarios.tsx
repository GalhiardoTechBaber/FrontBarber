import { useNavigate } from "react-router-dom";
import { dayAfter, today, useDemo } from "../../app/demo";
import { Button, PageHeading, Panel } from "../../components/FrontUI";

type Scenario = [label: string, path: string, fixture?: string];
const client: Scenario[] = [
  ["Agendar sem conta", "", "visitante"],
  ["Cliente com próximo atendimento", "", "reserva"],
  ["Sem serviços", "/agendar", "sem-servicos"],
  ["Sem profissional para o serviço", "/agendar/profissional", "sem-equipe"],
  ["Dia sem vagas", "/agendar/horario", "dia-fechado"],
  ["Carregando serviços", "/agendar?estado=carregando"],
  ["Carregando profissionais", "/agendar/profissional?estado=carregando"],
  ["Carregando horários", "/agendar/horario?estado=carregando"],
  ["Falha nos serviços", "/agendar?estado=erro"],
  ["Falha na equipe", "/agendar/profissional?estado=erro"],
  ["Falha nas vagas", "/agendar/horario?estado=erro"],
  ["Falha na confirmação", "/agendar/confirmar?estado=erro"],
  ["Horário já ocupado", "/agendar/confirmar", "reserva"],
  ["Sessão expirada", "/agendar/confirmar?estado=sessao", "visitante"],
  ["Senha incorreta", "/entrar?estado=erro", "visitante"],
  ["Cadastro inválido", "/criar-conta?estado=erro", "visitante"],
  ["Falha ao enviar instruções", "/recuperar-senha?estado=erro"],
  ["Falha na lista de agendamentos", "/meus-agendamentos?estado=erro"],
  ["Histórico vazio", "/meus-agendamentos?aba=historico"],
  ["Sem próximas reservas", "/meus-agendamentos"],
  [
    "Filtros sem resultados",
    "/meus-agendamentos?aba=historico&status=Cancelado&mes=2026-10",
  ],
  [
    "Falha ao cancelar",
    "/meus-agendamentos/AG-DEMO/cancelar?estado=erro",
    "reserva",
  ],
];
const team: Scenario[] = [
  ["Painel indisponível", "/admin?estado=erro"],
  ["Falha parcial na receita", "/admin?estado=receita"],
  ["Dia sem atendimentos", "/admin", "sem-reservas"],
  ["Filtros sem resultados", "/admin?data=" + dayAfter(today(), -1)],
  ["Catálogo vazio", "/admin/servicos", "sem-servicos"],
  ["Equipe vazia", "/admin/profissionais", "sem-equipe"],
  ["Lista de agendamentos vazia", "/admin/agendamentos", "sem-reservas"],
  ["Agenda sem atendimentos", "/admin/agenda", "sem-reservas"],
  ["Falha ao carregar serviços", "/admin/servicos?estado=erro"],
  ["Falha ao carregar profissionais", "/admin/profissionais?estado=erro"],
  ["Falha ao carregar agendamentos", "/admin/agendamentos?estado=erro"],
  ["Falha ao carregar agenda", "/admin/agenda?estado=erro"],
  ["Falha ao salvar serviço", "/admin/servicos/novo?estado=erro-salvar"],
  [
    "Falha ao salvar profissional",
    "/admin/profissionais/novo?estado=erro-salvar",
  ],
  [
    "Falha ao salvar horários",
    "/admin/configuracoes/horarios?estado=erro-salvar",
  ],
  ["Falha ao salvar agendamento", "/admin/agenda/novo?estado=erro-salvar"],
  ["Falha ao entrar como equipe", "/admin/entrar?estado=erro", "sem-agencia"],
];

export function DemoScenarios() {
  const { startScenario, leaveScenario, scenario } = useDemo();
  const navigate = useNavigate();
  function open([, path, fixture]: Scenario) {
    startScenario(fixture);
    navigate("/estacao11" + path);
  }
  return (
    <div className="page-container flow-page">
      <PageHeading
        title="Cenários de demonstração"
        description="Teste os estados do protótipo com dados temporários nesta aba."
      >
        <Button
          variant="secondary"
          onClick={() => {
            if (scenario) leaveScenario();
            navigate("/estacao11");
          }}
        >
          Voltar à barbearia
        </Button>
      </PageHeading>
      <div className="scenario-columns">
        {(
          [
            ["Cliente", client],
            ["Administração", team],
          ] as const
        ).map(([title, cases]) => (
          <Panel className="setup-panel" key={title}>
            <h2>{title}</h2>
            {cases.map((item) => (
              <Button
                key={item[0]}
                variant="secondary"
                onClick={() => open(item)}
              >
                {item[0]}
              </Button>
            ))}
          </Panel>
        ))}
      </div>
    </div>
  );
}
