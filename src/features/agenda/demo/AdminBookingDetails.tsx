import { useState } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import { ButtonLink } from "../../../components/ButtonLink";
import { Button, Panel, PageHeading, Badge } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { type Booking } from "../../../demo/tipos";
import { formatDate } from "../../../lib/datas";
import { BookingSummary } from "../../agendamento/BookingSummary";

export function AdminBookingDetails() {
  const { id } = useParams();
  const { data, update } = useDemo();
  const [params] = useSearchParams();
  const [error, setError] = useState("");
  const [cancel, setCancel] = useState(false);
  const item = data.bookings.find((booking) => booking.id === id);
  if (!item)
    return (
      <div className="admin-stack">
        <PageHeading title="Agendamento não encontrado" />
        <ButtonLink to="/estacao11/admin/agendamentos">Voltar</ButtonLink>
      </div>
    );
  if (params.has("salvo"))
    return (
      <div className="admin-stack">
        <PageHeading title="Agendamento criado" />
        <Panel className="setup-panel">
          <strong className="positive" role="status">
            Agendamento criado com sucesso
          </strong>
          <h2>{item.client.name}</h2>
          <p>
            {formatDate(item.date)} · {item.time}
          </p>
          <p>
            {item.service.title} · {item.professionalName}
          </p>
          <Badge status={item.status} />
          <div className="filter-row">
            <ButtonLink to={"/estacao11/admin/agenda?data=" + item.date}>Abrir agenda</ButtonLink>
            <ButtonLink variant="secondary" to="/estacao11/admin">
              Ir para o dashboard
            </ButtonLink>
          </div>
        </Panel>
      </div>
    );
  function change(changes: Partial<Booking>) {
    const saved = update((current) => ({
      ...current,
      bookings: current.bookings.map((b) => (b.id === id ? { ...b, ...changes } : b)),
    }));
    setError(saved ? "" : "Não foi possível salvar as alterações. Tente novamente.");
  }
  return (
    <div className="admin-stack">
      <PageHeading title="Detalhes do agendamento" description={item.id}>
        <ButtonLink to="/estacao11/admin/agendamentos" variant="secondary">
          Voltar
        </ButtonLink>
      </PageHeading>
      <div className="booking-layout">
        <BookingSummary
          service={item.service}
          professional={item.professionalName}
          date={item.date}
          time={item.time}
        />
        <Panel className="review-panel">
          <h2>{item.client.name}</h2>
          <p className="muted">{item.client.email}</p>
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          <Badge status={item.status} />
          {item.status === "Confirmado" && (
            <>
              <Button onClick={() => change({ status: "Concluído" })}>Concluir atendimento</Button>
              <Button variant="secondary" className="danger-link" onClick={() => setCancel(true)}>
                Cancelar agendamento
              </Button>
            </>
          )}
          {item.status === "Concluído" && (
            <label className="check-line">
              <input
                type="checkbox"
                checked={item.paid}
                onChange={(e) => change({ paid: e.target.checked })}
              />{" "}
              Recebimento confirmado
            </label>
          )}
          {cancel && item.status === "Confirmado" && (
            <div className="form-stack">
              <p>O horário será liberado. Confirma?</p>
              <Button
                variant="danger"
                onClick={() => {
                  change({ status: "Cancelado", paid: false });
                  setCancel(false);
                }}
              >
                Confirmar cancelamento
              </Button>
              <Button variant="secondary" onClick={() => setCancel(false)}>
                Manter reserva
              </Button>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
