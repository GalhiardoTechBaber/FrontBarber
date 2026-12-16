import { Link } from "react-router-dom";
import { Badge } from "../../../components/FrontUI";
import { type Booking } from "../../../demo/tipos";
import { formatDate } from "../../../lib/datas";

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
              {["Cliente", "Serviço", "Profissional", "Horário", "Status"].map((item) => (
                <th scope="col" key={item}>
                  {item}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link className="text-link" to={`/estacao11/admin/agendamentos/${item.id}`}>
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
