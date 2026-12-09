import { ButtonLink } from "../../components/ButtonLink";
import { Icon } from "../../components/Icon";

export function FirstAppointment() {
  return (
    <section
      className="first-appointment"
      aria-labelledby="first-appointment-title"
    >
      <span className="state-icon">
        <Icon name="calendar-plus" />
      </span>
      <h2 id="first-appointment-title">Agende seu primeiro horário</h2>
      <p>
        Você ainda não tem agendamentos. Escolha um serviço e encontre um
        horário disponível.
      </p>
      <div className="state-actions">
        <ButtonLink to="/estacao11/agendar">Agendar primeiro horário</ButtonLink>
        <ButtonLink to="/estacao11/meus-agendamentos" variant="secondary">
          Meus agendamentos
        </ButtonLink>
      </div>
    </section>
  );
}
