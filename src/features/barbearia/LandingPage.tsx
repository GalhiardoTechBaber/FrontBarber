import { ButtonLink } from "../../components/ButtonLink";
import { FirstAppointment } from "../agendamento/FirstAppointment";
import { ServiceCard } from "../servicos/ServiceCard";
import { formatPrice, type Service } from "../servicos/services";
import { Panel, PageHeading } from "../../components/FrontUI";
import { formatDate, today, useClientBookings, useDemo } from "../../app/demo";
import { brand } from "./brand";

export function LandingPage() {
  const { data } = useDemo();
  const next = useClientBookings()
    .filter((item) => item.status === "Confirmado" && item.date >= today())
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  return <InicioBarbearia data={data} next={next}/>;
}
type DadosInicio = {settings:{name:string;address:string};profile:{name:string}|null;services:Service[]};
type ProximaVisita = {id:string;date:string;time:string;professionalName:string;service:{title:string;duration:number;price:number};status:"Confirmado"};
export function InicioBarbearia({data,next}:{data:DadosInicio;next?:Omit<ProximaVisita,"status">&{status:"Confirmado"|"Concluído"|"Cancelado"}}) {
  if (next)
    return (
      <div className="page-container flow-page">
        <PageHeading
          title="Agendar horário"
          description={`Olá, ${data.profile?.name.split(" ")[0]}. Reserve um novo horário ou consulte sua próxima visita.`}
        />
        <Panel className="return-visit setup-panel">
          <h2>Seu próximo atendimento</h2>
          <strong className="text-link">
            {formatDate(next.date)} · {next.time}
          </strong>
          <h3>
            {next.service.title} · {next.professionalName}
          </h3>
          <p className="muted">
            {next.service.duration} minutos · {formatPrice(next.service.price)}{" "}
            · {next.status}
          </p>
          <div className="filter-row">
            <ButtonLink to={`/estacao11/meus-agendamentos/${next.id}`}>
              Ver detalhes
            </ButtonLink>
            <ButtonLink to="/estacao11/agendar" variant="secondary">
              Agendar novo horário
            </ButtonLink>
          </div>
        </Panel>
      </div>
    );
  return (
    <div className="page-container landing">
      <div className="desktop-home">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-content">
            <h1 id="hero-title">
              Seu próximo corte
              <br />
              começa aqui.
            </h1>
            <p>
              Escolha seus serviços, o profissional e o melhor horário para você.
            </p>
            <ButtonLink to="/estacao11/agendar">Agendar horário</ButtonLink>
          </div>
          <aside className="visit-card" aria-label="Endereço da barbearia">
            <h2>
              {data.settings.name === "Barbearia Estação 11"
                ? brand.name
                : data.settings.name}
            </h2>
            <p>{data.settings.address.split(" · ")[0]}</p>
            <span>{data.settings.address.split(" · ")[1]}</span>
          </aside>
        </section>
        <section className="services-section" aria-labelledby="services-title">
          <div className="section-heading">
            <h2 id="services-title">Serviços e preços</h2>
            <ButtonLink
              to={
                data.profile
                  ? "/estacao11/meus-agendamentos"
                  : "/estacao11/entrar"
              }
              variant="secondary"
            >
              {data.profile ? "Meus agendamentos" : "Entrar na minha conta"}
            </ButtonLink>
          </div>
          <div className="service-grid">
            {data.services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </section>
      </div>
      <div className="mobile-home">
        <div className="welcome">
          {data.profile && (
            <p className="greeting">Olá, {data.profile.name.split(" ")[0]}</p>
          )}
          <h1>Agendar horário</h1>
          <p>{data.profile ? `Seu próximo atendimento na ${data.settings.name} começa aqui.` : "Veja os serviços, preços e horários disponíveis antes de confirmar sua reserva."}</p>
        </div>
        {data.profile ? <FirstAppointment /> : <div className="state-actions">
          <ButtonLink to="/estacao11/agendar">Consultar horários</ButtonLink>
          <ButtonLink variant="secondary" to="/estacao11/entrar">Entrar na minha conta</ButtonLink>
        </div>}
        <section className="how-it-works" aria-labelledby="how-title">
          <h2 id="how-title">Como funciona</h2>
          <ol>
            {[
              "Escolha um ou mais serviços",
              "Selecione o profissional",
              "Defina a data e o horário",
            ].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
