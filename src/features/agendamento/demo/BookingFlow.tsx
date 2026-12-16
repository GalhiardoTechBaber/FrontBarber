import { Navigate, Link } from "react-router-dom";
import { ButtonLink } from "../../../components/ButtonLink";
import { Feedback } from "../../../components/Feedback";
import { Button, Panel, PageHeading, Field, ProfessionalCard } from "../../../components/FrontUI";

import { ServiceCard } from "../../servicos/ServiceCard";
import { toggleService } from "../../servicos/services";
import { BookingSummary } from "../BookingSummary";
import { BookingError } from "./BookingError";
import { DatePicker } from "./DatePicker";
import { steps, stepPath } from "./etapas";
import { useBookingFlow } from "./useBookingFlow";

export function BookingFlow() {
  const flow = useBookingFlow();
  const {
    data,
    navigate,
    location,
    draft,
    state,
    editing,
    choice,
    error,
    index,
    current,
    confirming,
    service,
    availableProfessionals,
    professional,
    choose,
    applyEdit,
    confirm,
  } = flow;
  if (!current) return <Navigate replace to="/estacao11/agendar" />;
  if (index > 0 && !service) return <Navigate replace to="/estacao11/agendar" />;
  if (index > 1 && !professional) return <Navigate replace to="/estacao11/agendar/profissional" />;
  if (index > 2 && !draft.time) return <Navigate replace to="/estacao11/agendar/horario" />;

  const actions = (
    <div className="booking-actions">
      <Button
        disabled={state === "carregando" || ![service, professional, choice.time, true][index]}
        onClick={() =>
          editing
            ? applyEdit()
            : navigate(
                index === 3
                  ? data.profile
                    ? "/estacao11/agendar/confirmar"
                    : "/estacao11/entrar?voltar=/estacao11/agendar/confirmar"
                  : stepPath(index + 1),
              )
        }
      >
        {editing
          ? "Salvar alteração"
          : index === 3 || ![service, professional, draft.time][index]
            ? current.prompt
            : "Continuar"}
      </Button>
      {(editing || index > 0) && (
        <ButtonLink to={editing ? stepPath(3) : stepPath(index - 1)} variant="secondary">
          {editing ? "Voltar ao resumo" : "Voltar"}
        </ButtonLink>
      )}
    </div>
  );

  const payment = (
    <div className="info-box">
      <strong>Pagamento na barbearia</strong>
      <p>Você paga após o atendimento.</p>
    </div>
  );
  const summary = {
    service,
    professional: professional?.name,
    date: choice.date,
    time: choice.time,
  };

  if (state === "erro" || state === "sessao" || state === "conflito") {
    return <BookingError {...flow} />;
  }
  return (
    <div className="page-container flow-page" key={location.pathname}>
      <ol className="stepper" aria-label="Etapas do agendamento">
        {steps.map((item, i) => (
          <li
            key={item.label}
            className={i === index ? "current" : i < index ? "complete" : ""}
            aria-current={i === index ? "step" : undefined}
          >
            {i < index ? (
              <Link to={stepPath(i)}>
                <span>{i + 1}</span>
                {item.label}
              </Link>
            ) : (
              <div>
                <span>{i + 1}</span>
                {item.label}
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="mobile-progress">
        <p>ETAPA {index + 1} DE 4</p>
        <div>
          {steps.map((item, i) => (
            <span key={item.slug} className={i <= index ? "filled" : ""} />
          ))}
        </div>
      </div>
      <div className="booking-layout">
        <div className="flow-main">
          <PageHeading
            title={
              editing
                ? ["Alterar serviços", "Alterar profissional", "Alterar horário"][index]
                : current.title
            }
            description={
              editing
                ? [
                    "O profissional e o horário serão mantidos quando disponíveis.",
                    "Os serviços e o horário serão mantidos quando disponíveis.",
                    "Escolha outro horário para os mesmos serviços e profissional.",
                  ][index]
                : confirming
                  ? data.profile
                    ? "Você já entrou. Confirme para reservar seu horário."
                    : "Preencha seus dados de contato para confirmar."
                  : current.description
            }
          />
          {state === "carregando" && index < 3 && (
            <div className="skeleton-list" role="status" aria-live="polite">
              <p>Carregando {["serviços", "profissionais", "horários"][index]}…</p>
              {[0, 1, 2].map((i) => (
                <Panel className="skeleton-card" key={i}>
                  <span />
                  <span />
                </Panel>
              ))}
            </div>
          )}
          {index === 0 &&
            state !== "carregando" &&
            (data.services.length ? (
              <fieldset className="service-grid service-options">
                <legend className="visually-hidden">Serviços</legend>
                {data.services.map((item) => (
                  <label key={item.id} className="choice-card">
                    <input
                      type="checkbox"
                      name="service"
                      aria-label={item.title}
                      checked={choice.serviceIds.includes(item.id)}
                      onChange={() =>
                        choose({ serviceIds: toggleService(choice.serviceIds, item.id) })
                      }
                    />
                    <ServiceCard service={item} />
                  </label>
                ))}
              </fieldset>
            ) : (
              <Feedback
                title="Nenhum serviço disponível"
                description="A barbearia ainda não tem serviços disponíveis para agendar."
                primary={["Consultar serviços", () => navigate(0)]}
                secondary={["Voltar ao início", "/estacao11"]}
              />
            ))}
          {index === 1 && state !== "carregando" && (
            <fieldset className="choice-grid">
              <legend className="visually-hidden">Profissional</legend>
              {availableProfessionals.map((item) => (
                <label className="choice-card" key={item.id}>
                  <input
                    type="radio"
                    name="professional"
                    aria-label={item.name}
                    checked={choice.professionalId === item.id}
                    onChange={() => choose({ professionalId: item.id })}
                  />
                  <ProfessionalCard {...item} photo={item.photo} />
                </label>
              ))}
              {!availableProfessionals.length && (
                <Feedback
                  title="Nenhum profissional atende a seleção"
                  description="Ajuste os serviços para encontrar um profissional que realize todos na mesma visita."
                  primary={["Alterar serviços", stepPath(0)]}
                  secondary={["Voltar ao início", "/estacao11"]}
                />
              )}
            </fieldset>
          )}
          {index === 2 && state !== "carregando" && service && professional && (
            <DatePicker
              date={choice.date}
              time={choice.time}
              duration={service.duration}
              professionalId={professional.id}
              onDate={(date) => choose({ date, time: "" })}
              onTime={(time) => choose({ time })}
            />
          )}
          {index === 3 && (!confirming || !data.profile) && <BookingSummary {...summary} edit />}
          {confirming && data.profile && (
            <>
              {payment}
              <Panel className="setup-panel">
                <h2>Dados de contato</h2>
                <strong>{data.profile.name}</strong>
                <p className="muted">
                  {data.profile.email}
                  {data.profile.phone && (
                    <>
                      <br />
                      {data.profile.phone}
                    </>
                  )}
                </p>
              </Panel>
            </>
          )}
        </div>
        {index < 3 ? (
          <aside className="booking-aside">
            <BookingSummary
              service={service}
              professional={professional?.name}
              date={index >= 2 ? choice.date : undefined}
              time={choice.time}
            >
              {actions}
            </BookingSummary>
          </aside>
        ) : confirming && data.profile ? (
          <BookingSummary {...summary} edit>
            <form className="form-stack booking-actions" onSubmit={confirm}>
              {error && (
                <p className="error-text" role="alert">
                  {error} <Link to="/estacao11/agendar/horario">Trocar horário</Link>
                </p>
              )}
              <Button type="submit">Confirmar agendamento</Button>
              <ButtonLink to="/estacao11/agendar/revisao" variant="secondary">
                Voltar
              </ButtonLink>
            </form>
          </BookingSummary>
        ) : (
          <Panel className="review-panel">
            {payment}
            {confirming ? (
              <form className="form-stack" onSubmit={confirm}>
                <Field label="Nome completo" name="name" autoComplete="name" required />
                <Field label="E-mail" type="email" name="email" autoComplete="email" required />
                <Field label="Telefone" type="tel" name="phone" autoComplete="tel" required />
                <Link
                  className="text-link"
                  to="/estacao11/entrar?voltar=/estacao11/agendar/confirmar"
                >
                  Já tem conta? Entrar
                </Link>
                <Link
                  className="text-link"
                  to="/estacao11/criar-conta?voltar=/estacao11/agendar/confirmar"
                >
                  Criar conta
                </Link>
                {error && (
                  <p className="error-text" role="alert">
                    {error} <Link to="/estacao11/agendar/horario">Trocar horário</Link>
                  </p>
                )}
                <Button type="submit">Confirmar agendamento</Button>
                <ButtonLink to="/estacao11/agendar/revisao" variant="secondary">
                  Voltar
                </ButtonLink>
              </form>
            ) : (
              actions
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}
