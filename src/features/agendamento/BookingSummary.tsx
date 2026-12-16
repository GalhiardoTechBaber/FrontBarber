import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Panel } from "../../components/FrontUI";
import { formatDate } from "../../lib/datas";
import { formatPrice } from "../../lib/dinheiro";

import { type BookedServices } from "../servicos/services";

export function BookingSummary({
  service,
  professional,
  date,
  time,
  edit,
  children,
}: {
  service?: BookedServices;
  professional?: string;
  date?: string;
  time?: string;
  edit?: boolean;
  children?: ReactNode;
}) {
  const rows = [
    {
      label: "Serviços",
      value:
        service?.items && service.items.length > 1 ? (
          <ul className="booking-service-list">
            {service.items.map((item) => (
              <li key={item.id}>
                {item.title} · {formatPrice(item.price)}
              </li>
            ))}
          </ul>
        ) : (
          service?.title || "Selecione um serviço"
        ),
      path: "/estacao11/agendar",
    },
    {
      label: "Profissional",
      value: professional || "A escolher",
      path: "/estacao11/agendar/profissional",
    },
    { label: "Data", value: date ? formatDate(date) : "A escolher" },
    {
      label: "Horário",
      value: time || "A escolher",
      path: "/estacao11/agendar/horario",
    },
  ];
  return (
    <Panel className="booking-summary">
      <h2>Seu agendamento</h2>
      <dl>
        {rows.map((row) => (
          <div key={row.label}>
            <div>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
            {edit && row.path && (
              <Link className="text-link" to={row.path + "?editar=revisao"}>
                Alterar
                <span className="visually-hidden"> {row.label.toLowerCase()}</span>
              </Link>
            )}
          </div>
        ))}
      </dl>
      <p className="booking-total">
        <strong>Total{service && ` · ${service.duration} min`}</strong>
        <span>{service ? formatPrice(service.price) : "—"}</span>
      </p>
      {children}
    </Panel>
  );
}
