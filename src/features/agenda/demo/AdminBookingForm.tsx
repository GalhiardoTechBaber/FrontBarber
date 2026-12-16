import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ButtonLink } from "../../../components/ButtonLink";
import { useScreenState } from "../../../components/Feedback";
import { Button, Panel, PageHeading, Field } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { dayAfter, validDate, today } from "../../../lib/datas";
import { formatPrice } from "../../../lib/dinheiro";
import { offersServices } from "../../profissionais/demo/professionals";

import { summarizeServices, toggleService } from "../../servicos/services";
import { hoursFor, isAvailable } from "./disponibilidade";

export function AdminBookingForm() {
  const { data, update } = useDemo();
  const [params] = useSearchParams();
  const { state, clear } = useScreenState();
  const nav = useNavigate();
  const requested = params.get("data");
  const [date, setDate] = useState(validDate(requested) ? requested : dayAfter(today(), 1));
  const [time, setTime] = useState(params.get("hora") || "");
  const [serviceIds, setServiceIds] = useState<string[]>(
    data.services.slice(0, 1).map((s) => s.id),
  );
  const [proId, setProId] = useState(
    params.get("profissional") || data.professionals.find((pro) => pro.active)?.id || "",
  );
  const [error, setError] = useState("");
  const service = summarizeServices(data.services, serviceIds);
  const candidates = data.professionals.filter((p) => offersServices(p, serviceIds));
  const pro = candidates.find((p) => p.id === proId);
  const slots =
    service && pro
      ? hoursFor(data, date, service.duration).filter((slot) =>
          isAvailable(data, pro.id, date, slot, service.duration),
        )
      : [];
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!service || !pro || !isAvailable(data, pro.id, date, time, service.duration)) {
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
      setError("Não foi possível confirmar o agendamento. Seus dados foram mantidos.");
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
          {service && (
            <strong>
              Total · {service.duration} min · {formatPrice(service.price)}
            </strong>
          )}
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
          <Button type="submit" disabled={!service || !pro || !slots.includes(time)}>
            Salvar agendamento
          </Button>
          <ButtonLink to="/estacao11/admin/agenda" variant="secondary">
            Voltar à agenda
          </ButtonLink>
        </form>
      </Panel>
    </div>
  );
}
