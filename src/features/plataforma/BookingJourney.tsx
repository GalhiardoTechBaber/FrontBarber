import { useState } from "react";
import { Badge, Button } from "../../components/FrontUI";
import { Icon } from "../../components/Icon";
import { formatPrice } from "../../lib/dinheiro";
const service = { title: "Corte masculino", price: 45, duration: 30 };
const professional = { name: "André Lima", rate: 40 };
const appointment = { client: "Marcos Alves", time: "10:30" };
const timeOptions = [appointment.time, "11:00", "11:30"];
const commission = formatPrice((service.price * professional.rate) / 100);
const price = formatPrice(service.price);
const unpaid = formatPrice(0);
export function BookingJourney() {
  const [selectedTime, setSelectedTime] = useState(appointment.time);
  const [bookedTime, setBookedTime] = useState("");
  const [paid, setPaid] = useState(false);

  function simulateBooking() {
    setBookedTime(selectedTime);
    setPaid(false);
  }

  return (
    <section className="page-container product-section" id="como-funciona">
      <div className="product-section-heading">
        <h2>Faça uma reserva de teste</h2>
        <p>
          Escolha um horário, clique em <strong>Simular reserva</strong> e depois marque o
          atendimento como pago.
        </p>
      </div>
      <ol className="product-journey">
        <li>
          <h3>Reserva do cliente</h3>
          <div className="product-example">
            <div className="product-example-title">
              <Icon name="calendar-plus" /> <strong>Seu agendamento</strong>
            </div>
            <dl className="product-example-details">
              <div>
                <dt>Serviço</dt>
                <dd>{service.title}</dd>
              </div>
              <div>
                <dt>Profissional</dt>
                <dd>{professional.name}</dd>
              </div>
            </dl>
            <div className="product-time-picker">
              <label htmlFor="product-demo-time">Horário</label>
              <select
                id="product-demo-time"
                value={selectedTime}
                onChange={(event) => setSelectedTime(event.target.value)}
              >
                {timeOptions.map((time) => (
                  <option key={time}>{time}</option>
                ))}
              </select>
            </div>
            <div className="product-example-total">
              <span>{service.duration} min</span>
              <strong>{price}</strong>
            </div>
            <Button type="button" onClick={simulateBooking} disabled={selectedTime === bookedTime}>
              Simular reserva
            </Button>
          </div>
        </li>
        <li>
          <h3>Agenda do profissional</h3>
          <div className="product-example">
            <div className="product-example-title">
              <Icon name="calendar-days" />{" "}
              <strong>Agenda de {professional.name.split(" ")[0]}</strong>
            </div>
            <div className="product-booking-row" aria-live="polite">
              {bookedTime ? (
                <>
                  <time dateTime={bookedTime}>{bookedTime}</time>
                  <div>
                    <strong>{appointment.client}</strong>
                    <span>{service.title}</span>
                  </div>
                </>
              ) : (
                <span>Aguardando a primeira reserva</span>
              )}
            </div>
            <label className="product-payment">
              <input
                type="checkbox"
                checked={paid}
                disabled={!bookedTime}
                onChange={(event) => setPaid(event.target.checked)}
              />
              Registrar atendimento pago
            </label>
          </div>
        </li>
        <li>
          <h3>Pagamento e comissão</h3>
          <div className="product-example product-example-finance">
            <div className="product-example-title">
              <strong>Fechamento do corte</strong>
              {paid ? (
                <Badge status="Pago" />
              ) : (
                <span className="status-badge product-pending">
                  {bookedTime ? "Pendente" : "Sem reserva"}
                </span>
              )}
            </div>
            <dl className="product-example-details" aria-live="polite">
              <div>
                <dt>Faturamento</dt>
                <dd>{paid ? price : unpaid}</dd>
              </div>
              <div>
                <dt>Comissão de {professional.rate}%</dt>
                <dd>{paid ? commission : unpaid}</dd>
              </div>
            </dl>
          </div>
        </li>
      </ol>
    </section>
  );
}
