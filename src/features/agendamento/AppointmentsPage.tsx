import { Link, useSearchParams } from "react-router-dom";
import { formatDate, today, useClientBookings } from "../../app/demo";
import { ButtonLink } from "../../components/ButtonLink";
import { Badge, PageHeading, Panel } from "../../components/FrontUI";
import { Feedback, useScreenState } from "../../components/Feedback";
import { Field } from "../../components/FrontUI";
import { formatPrice } from "../servicos/services";

export function AppointmentsPage() {
  const bookings = useClientBookings();
  const [params, setParams] = useSearchParams();
  const history = params.get("aba") === "historico";
  const { state, clear } = useScreenState();
  const month = params.get("mes") || "";
  const status = params.get("status") || "";
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }
  const list = bookings
    .filter(
      (item) =>
        (!month || item.date.startsWith(month)) &&
        (!status || item.status === status),
    )
    .filter((item) =>
      history
        ? item.status !== "Confirmado" || item.date < today()
        : item.status === "Confirmado" && item.date >= today(),
    );
  list.sort(
    (a, b) =>
      (a.date + a.time).localeCompare(b.date + b.time) * (history ? -1 : 1),
  );
  return (
    <div className="page-container flow-page">
      <PageHeading
        title="Meus agendamentos"
        description="Organize seus próximos cuidados."
      >
        <ButtonLink to="/estacao11/agendar">Novo agendamento</ButtonLink>
      </PageHeading>
      <div className="text-tabs" aria-label="Filtrar agendamentos">
        <button
          type="button"
          aria-pressed={!history}
          onClick={() => setParams({})}
        >
          Próximos
        </button>
        <button
          type="button"
          aria-pressed={history}
          onClick={() => setParams({ aba: "historico" })}
        >
          Histórico
        </button>
      </div>
      <div className="filter-row">
        <Field
          label="Período"
          type="month"
          value={month}
          onChange={(e) => filter("mes", e.target.value)}
        />
        <label className="field">
          Status
          <select
            value={status}
            onChange={(e) => filter("status", e.target.value)}
          >
            <option value="">Todos</option>
            {(history
              ? ["Concluído", "Cancelado", "Confirmado"]
              : ["Confirmado"]
            ).map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="appointment-list">
        {state === "erro" ? (
          <Feedback
            error
            title="Não foi possível carregar os agendamentos"
            description="Tente atualizar a lista. Suas reservas continuam registradas."
            primary={["Atualizar agendamentos", clear]}
            secondary={["Voltar ao início", "/estacao11"]}
          />
        ) : list.length ? (
          list.map((item) => (
            <Panel key={item.id} className="appointment-card">
              <Badge status={item.status} />
              <h2>{item.service.title}</h2>
              <strong className="text-link">
                {formatDate(item.date)}, às {item.time}.
              </strong>
              <p className="muted">
                {item.professionalName} · {item.service.duration} min ·{" "}
                {formatPrice(item.service.price)}
              </p>
              <ButtonLink
                to={`/estacao11/meus-agendamentos/${item.id}`}
                variant="secondary"
              >
                Ver detalhes
              </ButtonLink>
              {!history && (
                <Link
                  className="danger-link"
                  to={`/estacao11/meus-agendamentos/${item.id}/cancelar`}
                >
                  Cancelar agendamento
                </Link>
              )}
            </Panel>
          ))
        ) : month || status ? (
          <Feedback
            title="Nenhum agendamento encontrado"
            description="Nenhuma reserva corresponde ao período e ao status selecionados."
            primary={[
              "Limpar filtros",
              () => setParams(history ? { aba: "historico" } : {}),
            ]}
            secondary={["Voltar ao início", "/estacao11"]}
          />
        ) : history ? (
          <Feedback
            title="Seu histórico está vazio"
            description="Atendimentos concluídos e reservas canceladas aparecem aqui."
            primary={["Ver próximos agendamentos", () => setParams({})]}
            secondary={["Agendar horário", "/estacao11/agendar"]}
          />
        ) : (
          <Panel className="appointment-card">
            <h2>Nenhum próximo agendamento</h2>
            <p className="muted">
              Escolha um serviço e encontre um horário disponível.
            </p>
            <ButtonLink to="/estacao11/agendar">Agendar horário</ButtonLink>
          </Panel>
        )}
      </div>
    </div>
  );
}
