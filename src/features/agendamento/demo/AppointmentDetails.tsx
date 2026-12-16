import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ButtonLink } from "../../../components/ButtonLink";
import { useScreenState, Feedback } from "../../../components/Feedback";
import { Button, Panel, PageHeading, Badge } from "../../../components/FrontUI";
import { useDemo, useClientBookings } from "../../../demo/DemoProvider";
import { type Booking } from "../../../demo/tipos";

import { dayAfter, today, formatDate } from "../../../lib/datas";

import { isAvailable } from "../../agenda/demo/disponibilidade";
import { BookingSummary } from "../BookingSummary";

import { googleCalendarEvent } from "../googleCalendar";
import { DatePicker } from "./DatePicker";

const bookingTimeZone = "America/Sao_Paulo";
const bookingOffset = new Intl.DateTimeFormat("en-US", {
  timeZone: bookingTimeZone,
  timeZoneName: "longOffset",
});

function googleCalendarUrl(booking: Booking, shopName: string, address: string) {
  const localStart = `${booking.date}T${booking.time}:00`;
  const offset = bookingOffset
    .formatToParts(new Date(localStart + "Z"))
    .find((part) => part.type === "timeZoneName")!
    .value.slice(3);
  const start = new Date(localStart + (offset || "Z"));
  const end = new Date(start.getTime() + booking.service.duration * 60_000);
  return googleCalendarEvent({
    title: booking.service.title,
    shop: shopName,
    address,
    start,
    end,
    timeZone: bookingTimeZone,
  });
}

export function AppointmentDetails() {
  const { id, action } = useParams();
  const nav = useNavigate();
  const { data } = useDemo();
  const bookings = useClientBookings();
  const item = bookings.find((booking) => booking.id === id);
  if (!item)
    return (
      <section className="page-container flow-page">
        <PageHeading title="Agendamento não encontrado" />
        <ButtonLink to="/estacao11/meus-agendamentos" variant="secondary">
          Ver meus agendamentos
        </ButtonLink>
      </section>
    );
  if (action === "remarcar" && item.status === "Confirmado")
    return <Reschedule key={id} item={item} />;
  if (action === "cancelar" && item.status === "Confirmado") return <CancelBooking item={item} />;
  if (action === "cancelado")
    return item.status === "Cancelado" ? (
      <div className="page-container flow-page">
        <Panel className="result-panel">
          <Badge status="Cancelado" />
          <h1>Agendamento cancelado</h1>
          <p>Você pode reservar um novo horário quando quiser.</p>
          <ButtonLink to="/estacao11/agendar">Novo agendamento</ButtonLink>
          <ButtonLink to="/estacao11/meus-agendamentos?aba=historico" variant="secondary">
            Meus agendamentos
          </ButtonLink>
        </Panel>
      </div>
    ) : (
      <Navigate replace to={`/estacao11/meus-agendamentos/${id}`} />
    );
  const confirmed = action === "confirmado" && item.status === "Confirmado";
  return (
    <div className="page-container flow-page">
      <PageHeading
        title={confirmed ? "Seu horário está reservado!" : "Detalhes do agendamento"}
        description={
          confirmed ? "Estamos esperando por você na Barbearia Estação 11." : `Reserva #${item.id}`
        }
      />
      <div className="booking-layout">
        <div className="flow-main">
          {confirmed && (
            <Panel className="confirmation-panel">
              <Badge status="Confirmado" />
              <h2>Agendamento confirmado</h2>
              <p>
                {formatDate(item.date)}, às {item.time}.
              </p>
              <p>Chegue com 5 minutos de antecedência.</p>
              <p>{data.settings.address}</p>
            </Panel>
          )}
          <BookingSummary
            service={item.service}
            professional={item.professionalName}
            date={item.date}
            time={item.time}
          />
        </div>
        <Panel className="review-panel">
          {!confirmed && <Badge status={item.status} />}
          <a
            className="button button--secondary"
            target="_blank"
            rel="noreferrer"
            href={
              "https://www.google.com/maps/dir/?" +
              new URLSearchParams({ api: "1", destination: data.settings.address })
            }
          >
            Como chegar
          </a>
          {!confirmed && item.status === "Confirmado" && (
            <div className="info-box">
              <strong>Cancelamento</strong>
              <p>Consulte a barbearia para saber até quando é possível cancelar.</p>
            </div>
          )}
          {item.status === "Confirmado" && (
            <>
              <a
                className="button button--secondary"
                href={googleCalendarUrl(item, data.settings.name, data.settings.address)}
                target="_blank"
                rel="noreferrer"
              >
                Adicionar ao Google Agenda
              </a>
              <ButtonLink to={`/estacao11/meus-agendamentos/${id}/remarcar`} variant="secondary">
                Remarcar agendamento
              </ButtonLink>
              <ButtonLink
                className="danger-link"
                to={`/estacao11/meus-agendamentos/${id}/cancelar`}
                variant="secondary"
              >
                Cancelar agendamento
              </ButtonLink>
            </>
          )}
          <Button
            variant={confirmed ? "primary" : "secondary"}
            onClick={() => nav("/estacao11/meus-agendamentos")}
          >
            Meus agendamentos
          </Button>
        </Panel>
      </div>
    </div>
  );
}

function CancelBooking({ item }: { item: Booking }) {
  const { update } = useDemo();
  const { state, clear } = useScreenState();
  const [failed, setFailed] = useState(false);
  const nav = useNavigate();
  return (
    <div className="page-container flow-page">
      {failed || state === "erro" ? (
        <Feedback
          error
          title="Não foi possível cancelar"
          description="A reserva continua confirmada. Você pode revisar a solicitação ou ver os detalhes."
          primary={[
            "Rever cancelamento",
            () => {
              setFailed(false);
              clear();
            },
          ]}
          secondary={["Ver detalhes da reserva", "/estacao11/meus-agendamentos/" + item.id]}
        />
      ) : (
        <Panel className="result-panel">
          <h1>Cancelar agendamento?</h1>
          <p>Seu horário será liberado para outro cliente.</p>
          <BookingSummary
            service={item.service}
            professional={item.professionalName}
            date={item.date}
            time={item.time}
          />
          <Button
            variant="danger"
            onClick={() => {
              const saved = update((data) => ({
                ...data,
                bookings: data.bookings.map((booking) =>
                  booking.id === item.id
                    ? { ...booking, status: "Cancelado", paid: false }
                    : booking,
                ),
              }));
              if (!saved) {
                setFailed(true);
                return;
              }
              nav(`/estacao11/meus-agendamentos/${item.id}/cancelado`, {
                replace: true,
              });
            }}
          >
            Confirmar cancelamento
          </Button>
          <ButtonLink to={`/estacao11/meus-agendamentos/${item.id}`} variant="secondary">
            Manter agendamento
          </ButtonLink>
        </Panel>
      )}
    </div>
  );
}

function Reschedule({ item }: { item: Booking }) {
  const { data, update } = useDemo();
  const nav = useNavigate();
  const [date, setDate] = useState(item.date < today() ? dayAfter(today(), 1) : item.date);
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="page-container flow-page">
      <PageHeading
        title="Remarcar agendamento"
        description="Sua reserva atual é mantida até você confirmar a troca."
      />
      <div className="booking-layout">
        <div>
          <DatePicker
            date={date}
            time={time}
            duration={item.service.duration}
            professionalId={item.professionalId}
            ignoreId={item.id}
            onDate={(value) => {
              setDate(value);
              setTime("");
              setError("");
            }}
            onTime={(value) => {
              setTime(value);
              setError("");
            }}
          />
          {error && (
            <p role="alert" className="error-text">
              {error}
            </p>
          )}
        </div>
        <BookingSummary
          service={item.service}
          professional={item.professionalName}
          date={date}
          time={time}
        >
          <div className="booking-actions">
            <Button
              disabled={!time || (date === item.date && time === item.time)}
              onClick={() => {
                if (
                  !isAvailable(
                    data,
                    item.professionalId,
                    date,
                    time,
                    item.service.duration,
                    item.id,
                  )
                ) {
                  setError("Este horário não está disponível.");
                  return;
                }
                const saved = update((current) => ({
                  ...current,
                  bookings: current.bookings.map((booking) =>
                    booking.id === item.id ? { ...booking, date, time } : booking,
                  ),
                }));
                if (!saved) {
                  setError("Não foi possível remarcar. Sua reserva atual foi mantida.");
                  return;
                }
                nav(`/estacao11/meus-agendamentos/${item.id}/confirmado`, {
                  replace: true,
                });
              }}
            >
              Confirmar novo horário
            </Button>
            <ButtonLink to={`/estacao11/meus-agendamentos/${item.id}`} variant="secondary">
              Voltar
            </ButtonLink>
          </div>
        </BookingSummary>
      </div>
    </div>
  );
}
