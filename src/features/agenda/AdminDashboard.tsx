import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import {
  dayAfter,
  formatDate,
  minutes,
  today,
  validDate,
  useDemo,
} from "../../app/demo";
import { Feedback, useScreenState } from "../../components/Feedback";
import { Button } from "../../components/FrontUI";
import { ButtonLink } from "../../components/ButtonLink";
import { DateFilter } from "./DateFilter";
import { PageHeading, Panel } from "../../components/FrontUI";
import { formatPrice } from "../servicos/services";
import {
  CommissionTotals,
  commissionRows,
} from "../profissionais/CommissionPages";
import { BookingTable } from "./AdminBookingPages";

export function AdminDashboard({ setup = false }: { setup?: boolean }) {
  const { data, setupShop } = useDemo();
  const { state, clear } = useScreenState();
  const [params] = useSearchParams();
  const initialDate = params.get("data");
  const [date, setDate] = useState(
    validDate(initialDate) ? initialDate : today(),
  );
  const confirmed = data.bookings.filter((item) => item.status !== "Cancelado");
  const day = confirmed.filter((item) => item.date === date);
  const income = day.reduce((sum, item) => sum + item.service.price, 0);
  const active = data.professionals.filter((item) => item.active);
  const hours = data.settings;
  const workingDay = hours.days.includes(
    String(new Date(date + "T12:00:00Z").getUTCDay()),
  );
  const breakMinutes =
    hours.breakStart && hours.breakEnd
      ? minutes(hours.breakEnd) - minutes(hours.breakStart)
      : 0;
  const capacity = workingDay
    ? Math.max(0, minutes(hours.close) - minutes(hours.open) - breakMinutes)
    : 0;
  const occupied = (id: string) =>
    day
      .filter((item) => item.professionalId === id)
      .reduce((n, item) => n + item.service.duration, 0);
  const percent = (value: number, total: number) =>
    total ? Math.min(100, Math.round((value * 100) / total)) : 0;
  const emails = new Set(day.map((item) => item.client.email));
  for (const booking of confirmed)
    if (booking.date < date) emails.delete(booking.client.email);
  const counts = [
    !!data.services.length,
    !!data.professionals.length,
    data.hoursConfigured,
  ];
  const checklist = [
    [
      "Criar o primeiro serviço",
      "Nome, valor e duração do atendimento.",
      "/estacao11/admin/servicos/" + (data.services[0]?.id || "novo"),
    ],
    [
      "Cadastrar o primeiro profissional",
      "Quem atende e quais serviços realiza.",
      "/estacao11/admin/profissionais/" + (data.professionals[0]?.id || "novo"),
    ],
    [
      "Definir horários de atendimento",
      "Dias, abertura e fechamento.",
      "/estacao11/admin/configuracoes/horarios",
    ],
  ];
  const dates = Array.from({ length: 7 }, (_, i) => dayAfter(date, i - 6));
  const revenue = dates.map((key) =>
    confirmed
      .filter(
        (item) => item.date === key && item.status === "Concluído" && item.paid,
      )
      .reduce((sum, item) => sum + item.service.price, 0),
  );
  const largest = Math.max(...revenue, 1);
  return (
    <div className="admin-stack">
      <PageHeading
        title={
          setup || counts.some((done) => !done)
            ? [
                "Vamos preparar sua barbearia",
                "Serviço criado",
                "Equipe cadastrada",
                "Tudo pronto para agendar",
              ][counts.filter(Boolean).length]
            : "Dashboard"
        }
        description={`${data.settings.name} / ${formatDate(date, true)}`}
      >
        <ButtonLink to="/estacao11/admin/comissoes" variant="secondary">
          Comissões
        </ButtonLink>
      </PageHeading>
      {state === "erro" ? (
        <Feedback
          error
          title="Não foi possível carregar o painel"
          description="Tente recarregar os indicadores ou abra a agenda para acompanhar os atendimentos."
          primary={["Recarregar painel", clear]}
          secondary={["Abrir agenda", "/estacao11/admin/agenda"]}
        />
      ) : setup || counts.some((value) => !value) ? (
        <Panel className="setup-panel">
          <h2>
            {counts.every(Boolean)
              ? "Sua agenda está pronta"
              : "Prepare sua agenda em 3 passos"}
          </h2>
          <p className="muted">
            {counts.every(Boolean)
              ? "Serviço, profissional e horários definidos. Agora você pode criar o primeiro agendamento."
              : "Cadastre o que será oferecido antes de receber os primeiros agendamentos."}
          </p>
          <progress value={counts.filter(Boolean).length} max={3} />
          <p>{counts.filter(Boolean).length} de 3 etapas concluídas</p>
          {checklist.map(([label, description, to], i) => (
            <div className="setup-item" key={to}>
              <div>
                <strong>
                  {counts[i] ? "✓" : String(i + 1).padStart(2, "0")} · {label}
                </strong>
                <p className="muted">{description}</p>
              </div>
              {(counts[i] || counts.indexOf(false) === i) && (
                <ButtonLink
                  variant="secondary"
                  to={to + "?origem=configuracao"}
                >
                  {counts[i]
                    ? "Editar"
                    : [
                        "Criar serviço",
                        "Cadastrar profissional",
                        "Definir horários",
                      ][i]}
                </ButtonLink>
              )}
            </div>
          ))}
          {counts.every(Boolean) && (
            <ButtonLink to="/estacao11/admin/agenda/novo">
              Criar primeiro agendamento
            </ButtonLink>
          )}
        </Panel>
      ) : (
        <>
          <div className="admin-subhead">
            <div>
              <h2>Sua barbearia, em dia</h2>
              <p className="muted">
                Um panorama dos atendimentos e resultados de hoje.
              </p>
            </div>
            <DateFilter date={date} onChange={setDate} />
          </div>
          {date !== today() && !day.length ? (
            <Feedback
              title={`Nenhum resultado em ${formatDate(date, true)}`}
              description="Nenhum atendimento corresponde aos filtros selecionados."
              primary={["Limpar filtros", () => setDate(today())]}
              secondary={[
                "Abrir agenda",
                "/estacao11/admin/agenda?data=" + date,
              ]}
            />
          ) : (
            <>
              <div className="metric-grid">
                {[
                  ["Agendamentos no dia", day.length],
                  ["Receita prevista", formatPrice(income)],
                  [
                    "Ocupação da agenda",
                    percent(
                      active.reduce((n, pro) => n + occupied(pro.id), 0),
                      capacity * active.length,
                    ) + "%",
                  ],
                  ["Novos clientes", emails.size],
                ].map(([label, value]) => (
                  <Panel className="metric" key={label}>
                    <p>{label}</p>
                    {label === "Receita prevista" && state === "receita" ? (
                      <>
                        <strong>—</strong>
                        <p>Falha ao carregar</p>
                        <Button variant="secondary" onClick={clear}>
                          Recarregar receita
                        </Button>
                      </>
                    ) : (
                      <strong>{value}</strong>
                    )}
                  </Panel>
                ))}
              </div>
              <Panel>
                <div className="panel-heading">
                  <h2>Próximos atendimentos</h2>
                  <ButtonLink
                    variant="secondary"
                    to={"/estacao11/admin/agenda?data=" + date}
                  >
                    Abrir agenda
                  </ButtonLink>
                </div>
                {day.some((item) => item.status === "Confirmado") ? (
                  <BookingTable
                    items={day
                      .filter((item) => item.status === "Confirmado")
                      .sort((a, b) => a.time.localeCompare(b.time))
                      .slice(0, 4)}
                  />
                ) : (
                  <Feedback
                    title="Nenhum atendimento para este dia"
                    description="Você pode criar uma reserva ou consultar a agenda."
                    primary={[
                      "Criar agendamento",
                      "/estacao11/admin/agenda/novo?data=" + date,
                    ]}
                    secondary={[
                      "Consultar agenda",
                      "/estacao11/admin/agenda?data=" + date,
                    ]}
                  />
                )}
              </Panel>
              <Panel className="setup-panel">
                <h2>Comissões da equipe</h2>
                <p className="muted">
                  {setupShop
                    ? "Este mês"
                    : "Outubro de 2026 · Dados de exemplo"}
                </p>
                <CommissionTotals
                  rows={commissionRows(data, setupShop ? "atual" : "outubro")}
                />
                <div>
                  <ButtonLink
                    variant="secondary"
                    to="/estacao11/admin/comissoes"
                  >
                    Ver comissões
                  </ButtonLink>
                </div>
              </Panel>
              <div className="dashboard-bottom">
                <Panel>
                  <h2>Receita da semana</h2>
                  <p className="muted">Atendimentos concluídos e pagos</p>
                  <div className="bar-chart">
                    {dates.map((key, i) => (
                      <div key={key} title={formatPrice(revenue[i])}>
                        <span
                          aria-hidden="true"
                          style={{
                            height: `${Math.max(3, (revenue[i] / largest) * 110)}px`,
                          }}
                        />
                        <small>{formatDate(key, true)}</small>
                        <small>{formatPrice(revenue[i])}</small>
                      </div>
                    ))}
                  </div>
                </Panel>
                <Panel>
                  <h2>Equipe hoje</h2>
                  <div className="team-activity">
                    {active.map((pro) => (
                      <div key={pro.id}>
                        <strong>{pro.name}</strong>
                        <span>{percent(occupied(pro.id), capacity)}%</span>
                        <progress
                          aria-label={`Ocupação de ${pro.name}`}
                          value={percent(occupied(pro.id), capacity)}
                          max={100}
                        />
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
