import { useState, type FormEvent } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  dayAfter,
  formatDate,
  hoursFor,
  isAvailable,
  minutes,
  today,
  useDemo,
  type Booking,
  type DemoData,
  validDate,
} from "../../app/demo";
import { ButtonLink } from "../../components/ButtonLink";
import {
  Badge,
  Button,
  Field,
  PageHeading,
  Panel,
} from "../../components/FrontUI";
import { Feedback, useScreenState } from "../../components/Feedback";
import { DateFilter } from "./DateFilter";
import { BookingSummary } from "../agendamento/BookingSummary";
import {
  offersServices,
  type Professional,
} from "../profissionais/professionals";
import { formatPrice, summarizeServices, toggleService } from "../servicos/services";

export function BookingTable({ items }: { items: Booking[] }) {
  return items.length ? (
    <>
      <div className="compact-bookings">
        {items.map((item) => (
          <Link
            key={item.id}
            className="compact-booking"
            to={`/estacao11/admin/agendamentos/${item.id}`}
          >
            <div>
              <strong>{item.time}</strong>
              <Badge status={item.status} />
            </div>
            <strong>{item.client.name}</strong>
            <small>
              {item.service.title} · {item.professionalName}
            </small>
            <small>{formatDate(item.date, true)}</small>
          </Link>
        ))}
      </div>
      <div className="table-scroll desktop-bookings">
        <table>
          <thead>
            <tr>
              {["Cliente", "Serviço", "Profissional", "Horário", "Status"].map(
                (item) => (
                  <th scope="col" key={item}>
                    {item}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link
                    className="text-link"
                    to={`/estacao11/admin/agendamentos/${item.id}`}
                  >
                    {item.client.name}
                  </Link>
                </td>
                <td>{item.service.title}</td>
                <td>{item.professionalName}</td>
                <td>
                  {item.time}
                  <small>{formatDate(item.date, true)}</small>
                </td>
                <td>
                  <Badge status={item.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  ) : (
    <p className="muted">Nenhum agendamento encontrado.</p>
  );
}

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
        <ButtonLink to="/estacao11/admin/agenda/novo">
          Novo agendamento
        </ButtonLink>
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
            <BookingTable
              items={list.slice(currentPage * 6, currentPage * 6 + 6)}
            />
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
      <Link
        className="agenda-slot occupied"
        to={`/estacao11/admin/agendamentos/${item.id}`}
      >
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
        <ButtonLink to={`/estacao11/admin/agenda/novo?data=${date}`}>
          Novo agendamento
        </ButtonLink>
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
        Selecione uma vaga livre para criar uma reserva ou um atendimento para
        ver os detalhes.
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
          {!data.bookings.some(
            (item) => item.date === date && item.status !== "Cancelado",
          ) && (
            <Feedback
              title={`Nenhum atendimento em ${formatDate(date, true)}`}
              description="Você pode criar uma reserva ou consultar outro dia."
              primary={[
                "Criar agendamento",
                "/estacao11/admin/agenda/novo?data=" + date,
              ]}
              secondary={["Voltar à agenda", () => setDate(today())]}
            />
          )}
          <div className="agenda-scroll">
            <table className="daily-agenda">
              <caption className="visually-hidden">
                Agenda por profissional e horário
              </caption>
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
                        <AgendaSlot
                          data={data}
                          pro={pro}
                          date={date}
                          slot={slot}
                        />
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

export function AdminBookingForm() {
  const { data, update } = useDemo();
  const [params] = useSearchParams();
  const { state, clear } = useScreenState();
  const nav = useNavigate();
  const requested = params.get("data");
  const [date, setDate] = useState(
    validDate(requested) ? requested : dayAfter(today(), 1),
  );
  const [time, setTime] = useState(params.get("hora") || "");
  const [serviceIds, setServiceIds] = useState<string[]>(data.services.slice(0, 1).map((s) => s.id));
  const [proId, setProId] = useState(
    params.get("profissional") ||
      data.professionals.find((pro) => pro.active)?.id ||
      "",
  );
  const [error, setError] = useState("");
  const service = summarizeServices(data.services, serviceIds);
  const candidates = data.professionals.filter((p) =>
    offersServices(p, serviceIds),
  );
  const pro = candidates.find((p) => p.id === proId);
  const slots = service && pro ? hoursFor(data, date, service.duration).filter((slot) =>
    isAvailable(data, pro.id, date, slot, service.duration),
  ) : [];
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !service ||
      !pro ||
      !isAvailable(data, pro.id, date, time, service.duration)
    ) {
      setError("Escolha um serviço, profissional e horário disponível.");
      return;
    }
    const values = new FormData(event.currentTarget);
    const client = {
      name: String(values.get("name")).trim(),
      email: String(values.get("email")).trim().toLowerCase(),
    };
    if (!client.name) {
      setError("Informe o nome do cliente.");
      return;
    }
    const id = "AG-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const saved =
      state !== "erro-salvar" &&
      update((current) => ({
        ...current,
        bookings: [
          ...current.bookings,
          {
            id,
            client,
            service,
            professionalId: pro.id,
            professionalName: pro.name,
            date,
            time,
            status: "Confirmado",
            paid: false,
          },
        ],
      }));
    if (!saved) {
      setError(
        "Não foi possível confirmar o agendamento. Seus dados foram mantidos.",
      );
      clear();
      return;
    }
    nav(`/estacao11/admin/agendamentos/${id}?salvo=1`);
  }
  return (
    <div className="admin-stack">
      <PageHeading title="Novo agendamento" />
      <Panel className="editor-panel">
        <form className="form-stack" onSubmit={save}>
          <Field label="Nome do cliente" name="name" required />
          <Field label="E-mail do cliente" name="email" type="email" required />
          <fieldset className="form-stack">
            <legend>Serviços</legend>
            {data.services.map((item) => (
              <label className="check-line" key={item.id}>
                <input
                  type="checkbox"
                  checked={serviceIds.includes(item.id)}
                  onChange={() => {
                    setServiceIds((ids) => toggleService(ids, item.id));
                    setTime("");
                  }}
                />
                {item.title} · {item.duration} min · {formatPrice(item.price)}
              </label>
            ))}
          </fieldset>
          {service && <strong>Total · {service.duration} min · {formatPrice(service.price)}</strong>}
          {service && !candidates.length && (
            <p className="muted">Nenhum profissional realiza todos os serviços selecionados.</p>
          )}
          <label className="field">
            Profissional
            <select
              aria-label="Profissional"
              value={pro?.id || ""}
              onChange={(e) => {
                setProId(e.target.value);
                setTime("");
              }}
              required
            >
              <option value="">Selecionar</option>
              {candidates.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="Data"
            type="date"
            min={today()}
            value={date}
            onChange={(e) => {
              if (e.target.value) {
                setDate(e.target.value);
                setTime("");
              }
            }}
            required
          />
          <label className="field">
            Horário
            <select
              aria-label="Horário"
              value={slots.includes(time) ? time : ""}
              onChange={(e) => setTime(e.target.value)}
              required
            >
              <option value="">Escolher horário</option>
              {slots.map((slot) => (
                <option key={slot}>{slot}</option>
              ))}
            </select>
          </label>
          {service && pro && !slots.length && (
            <p className="muted">Nenhum horário disponível nesta data.</p>
          )}
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={!service || !pro || !slots.includes(time)}>Salvar agendamento</Button>
          <ButtonLink to="/estacao11/admin/agenda" variant="secondary">
            Voltar à agenda
          </ButtonLink>
        </form>
      </Panel>
    </div>
  );
}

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
            <ButtonLink to={"/estacao11/admin/agenda?data=" + item.date}>
              Abrir agenda
            </ButtonLink>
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
      bookings: current.bookings.map((b) =>
        b.id === id ? { ...b, ...changes } : b,
      ),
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
          {error && <p className="error-text" role="alert">{error}</p>}
          <Badge status={item.status} />
          {item.status === "Confirmado" && (
            <>
              <Button onClick={() => change({ status: "Concluído" })}>
                Concluir atendimento
              </Button>
              <Button
                variant="secondary"
                className="danger-link"
                onClick={() => setCancel(true)}
              >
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
