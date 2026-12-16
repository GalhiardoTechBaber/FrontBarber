import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ButtonLink } from "../../../components/ButtonLink";
import { useScreenState, Feedback } from "../../../components/Feedback";
import { Button, Panel, PageHeading } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { type DemoData } from "../../../demo/tipos";

import { dayAfter, validDate, today, formatDate, minutes } from "../../../lib/datas";
import { type Professional } from "../../profissionais/demo/professionals";

import { DateFilter } from "../DateFilter";
import { hoursFor, isAvailable } from "./disponibilidade";

function AgendaSlot({
  data,
  pro,
  date,
  slot,
  compact = false,
}: {
  data: DemoData;
  pro: Professional;
  date: string;
  slot: string;
  compact?: boolean;
}) {
  const item = data.bookings.find(
    (b) =>
      b.professionalId === pro.id &&
      b.date === date &&
      b.status !== "Cancelado" &&
      minutes(slot) >= minutes(b.time) &&
      minutes(slot) < minutes(b.time) + b.service.duration,
  );
  const prefix = compact ? slot + " · " : "";
  if (item)
    return (
      <Link className="agenda-slot occupied" to={`/estacao11/admin/agendamentos/${item.id}`}>
        <strong>
          {prefix}
          {slot === item.time ? item.client.name : "Em atendimento"}
        </strong>
        {!compact && (
          <small>
            {item.service.title} · {item.service.duration} min
          </small>
        )}
      </Link>
    );
  if (!isAvailable(data, pro.id, date, slot, 30))
    return <span className="agenda-slot muted">{prefix}Indisponível</span>;
  return (
    <Link
      className="agenda-slot"
      aria-label={`${pro.name}, ${slot}, disponível`}
      to={`/estacao11/admin/agenda/novo?data=${date}&hora=${slot}&profissional=${pro.id}`}
    >
      {prefix}
      {compact ? "Livre" : "Disponível"}
    </Link>
  );
}

export function AdminAgenda() {
  const { data } = useDemo();
  const [params] = useSearchParams();
  const { state, clear } = useScreenState();
  const requested = params.get("data");
  const [date, setDate] = useState(validDate(requested) ? requested : today());
  const team = data.professionals.filter((pro) => pro.active);
  const slots = hoursFor(data, date);
  return (
    <div className="admin-stack">
      <PageHeading title="Agenda" description={formatDate(date)} />
      <div className="filter-row agenda-toolbar">
        <DateFilter compact date={date} onChange={setDate} />
        <Button variant="secondary" onClick={() => setDate(today())}>
          Hoje
        </Button>
        <input
          aria-label="Data da agenda"
          type="date"
          value={date}
          onChange={(e) => {
            if (e.target.value) setDate(e.target.value);
          }}
        />
        <ButtonLink to={`/estacao11/admin/agenda/novo?data=${date}`}>Novo agendamento</ButtonLink>
      </div>
      <div className="date-shortcuts">
        {[0, 1, 2]
          .map((i) => dayAfter(today(), i))
          .map((day) => (
            <Button
              key={day}
              variant={day === date ? "primary" : "secondary"}
              onClick={() => setDate(day)}
              aria-pressed={day === date}
            >
              {formatDate(day, true)}
            </Button>
          ))}
      </div>
      <p className="muted">
        Selecione uma vaga livre para criar uma reserva ou um atendimento para ver os detalhes.
      </p>
      {state === "erro" ? (
        <Feedback
          error
          title="Não foi possível carregar a agenda"
          description="A falha ao carregar não alterou os atendimentos marcados."
          primary={["Recarregar", clear]}
          secondary={["Voltar ao painel", "/estacao11/admin"]}
        />
      ) : (
        <>
          {!data.bookings.some((item) => item.date === date && item.status !== "Cancelado") && (
            <Feedback
              title={`Nenhum atendimento em ${formatDate(date, true)}`}
              description="Você pode criar uma reserva ou consultar outro dia."
              primary={["Criar agendamento", "/estacao11/admin/agenda/novo?data=" + date]}
              secondary={["Voltar à agenda", () => setDate(today())]}
            />
          )}
          <div className="agenda-scroll">
            <table className="daily-agenda">
              <caption className="visually-hidden">Agenda por profissional e horário</caption>
              <thead>
                <tr>
                  <th scope="col">Horário</th>
                  {team.map((pro) => (
                    <th scope="col" key={pro.id}>
                      {pro.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {slots.map((slot) => (
                  <tr key={slot}>
                    <th scope="row">{slot}</th>
                    {team.map((pro) => (
                      <td key={pro.id}>
                        <AgendaSlot data={data} pro={pro} date={date} slot={slot} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {!slots.length && <p>Sem expediente nesta data.</p>}
          </div>
          <div className="compact-agenda">
            {team.map((pro) => (
              <Panel key={pro.id}>
                <h2>{pro.name}</h2>
                {slots.length ? (
                  <div className="compact-slots">
                    {slots.map((slot) => (
                      <AgendaSlot
                        key={slot}
                        data={data}
                        pro={pro}
                        date={date}
                        slot={slot}
                        compact
                      />
                    ))}
                  </div>
                ) : (
                  <p>Sem expediente nesta data.</p>
                )}
              </Panel>
            ))}
          </div>
          {!data.professionals.some((p) => p.active) && (
            <Panel>
              <p>Nenhum profissional ativo.</p>
              <ButtonLink to="/estacao11/admin/profissionais/novo">
                Cadastrar profissional
              </ButtonLink>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
