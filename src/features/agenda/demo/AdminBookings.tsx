import { useState } from "react";
import { ButtonLink } from "../../../components/ButtonLink";
import { useScreenState, Feedback } from "../../../components/Feedback";
import { Button, Panel, PageHeading, Field } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { DateFilter } from "../DateFilter";
import { BookingTable } from "./BookingTable";

export function AdminBookings() {
  const { data } = useDemo();
  const { state, clear } = useScreenState();
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const list = data.bookings
    .filter(
      (item) =>
        (!date || item.date === date) &&
        (!status || item.status === status) &&
        (item.client.name + " " + item.client.email)
          .toLocaleLowerCase("pt-BR")
          .includes(search.trim().toLocaleLowerCase("pt-BR")),
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const total = Math.max(1, Math.ceil(list.length / 6));
  const currentPage = Math.min(page, total - 1);
  return (
    <div className="admin-stack">
      <PageHeading title="Agendamentos">
        <ButtonLink to="/estacao11/admin/agenda/novo">Novo agendamento</ButtonLink>
      </PageHeading>
      {state === "erro" ? (
        <Feedback
          error
          title="Não foi possível carregar os agendamentos"
          description="A falha ao carregar não alterou as reservas registradas."
          primary={["Recarregar", clear]}
          secondary={["Voltar ao painel", "/estacao11/admin"]}
        />
      ) : !data.bookings.length ? (
        <Feedback
          title="Ainda não há agendamentos"
          description="Crie uma reserva para um cliente ou consulte os horários da equipe."
          primary={["Criar agendamento", "/estacao11/admin/agenda/novo"]}
          secondary={["Abrir agenda", "/estacao11/admin/agenda"]}
        />
      ) : (
        <>
          <div className="filter-row">
            <DateFilter
              date={date}
              onChange={(value) => {
                setDate(value);
                setPage(0);
              }}
              compact
            />
            {date && (
              <Button variant="secondary" onClick={() => setDate("")}>
                Limpar data
              </Button>
            )}
            <Field
              label="Buscar cliente"
              type="search"
              placeholder="Nome ou e-mail"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
            <label className="field">
              Status
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(0);
                }}
              >
                <option value="">Todos</option>
                {["Confirmado", "Concluído", "Cancelado"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <Panel>
            <h2>Atendimentos</h2>
            <BookingTable items={list.slice(currentPage * 6, currentPage * 6 + 6)} />
            <div className="filter-row">
              <p className="muted">
                {list.length} agendamentos · {currentPage + 1} / {total}
              </p>
              <Button
                variant="secondary"
                disabled={currentPage === 0}
                onClick={() => setPage(currentPage - 1)}
              >
                Anterior
              </Button>
              <Button
                variant="secondary"
                disabled={currentPage + 1 >= total}
                onClick={() => setPage(currentPage + 1)}
              >
                Próxima
              </Button>
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
