import { useEffect, useState, type FormEvent } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { dayAfter, isAvailable, today, useDemo } from "../../app/demo";
import { ButtonLink } from "../../components/ButtonLink";
import {
  Button,
  Field,
  PageHeading,
  Panel,
  ProfessionalCard,
} from "../../components/FrontUI";
import { Feedback, useScreenState } from "../../components/Feedback";
import { ServiceCard } from "../servicos/ServiceCard";
import { offersServices } from "../profissionais/professionals";
import { summarizeServices, toggleService } from "../servicos/services";
import { BookingSummary } from "./BookingSummary";
import { DatePicker } from "./DatePicker";

const steps = [
  {
    slug: "",
    label: "Serviços",
    title: "Escolha seus serviços",
    description: "Selecione um ou mais serviços para fazer na mesma visita.",
    prompt: "Escolha pelo menos um serviço",
  },
  {
    slug: "profissional",
    label: "Profissional",
    title: "Escolha o profissional",
    description: "Conheça os profissionais da Barbearia Estação 11.",
    prompt: "Escolha um profissional",
  },
  {
    slug: "horario",
    label: "Data e horário",
    title: "Escolha o melhor horário",
    description: "Horários no fuso de São Paulo.",
    prompt: "Escolha um horário",
  },
  {
    slug: "revisao",
    label: "Revisão",
    title: "Confira seu agendamento",
    description: "Revise sua escolha antes de concluir a reserva.",
    prompt: "Continuar para confirmar",
  },
];
const stepPath = (index: number) =>
  steps[index].slug
    ? "/estacao11/agendar/" + steps[index].slug
    : "/estacao11/agendar";
type BookingDraft = {
  serviceIds: string[];
  professionalId: string;
  date: string;
  time: string;
};

export function BookingFlow() {
  const { data, update, draftKey } = useDemo();
  const navigate = useNavigate();
  const location = useLocation();
  const { step = "" } = useParams();
  const [draft, setDraft] = useState<BookingDraft>(() => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem(draftKey) || "null",
      ) as (BookingDraft & { serviceId?: string }) | null;
      if (saved) {
        const { serviceId, ...values } = saved;
        return { ...values, serviceIds: values.serviceIds ?? (serviceId ? [serviceId] : []) };
      }
    } catch {
      /* Start a fresh reservation. */
    }
    return {
      serviceIds: [],
      professionalId: "",
      date: dayAfter(today(), 1),
      time: "",
    };
  });
  const { state, clear } = useScreenState();
  const editing =
    new URLSearchParams(location.search).get("editar") === "revisao";
  const [pending, setPending] = useState<Partial<BookingDraft>>({});
  useEffect(() => {
    setPending({});
  }, [location.pathname, editing]);
  const choice = editing ? { ...draft, ...pending } : draft;
  const [error, setError] = useState("");
  const index =
    step === "confirmar" ? 3 : steps.findIndex((item) => item.slug === step);
  const current = steps[index];
  const confirming = step === "confirmar";
  const service = summarizeServices(data.services, choice.serviceIds);
  const availableProfessionals = data.professionals.filter((item) =>
    offersServices(item, choice.serviceIds),
  );
  const professional = availableProfessionals.find((item) => item.id === choice.professionalId);
  function change(values: Partial<BookingDraft>) {
    const next = { ...draft, ...values };
    setDraft(next);
    sessionStorage.setItem(draftKey, JSON.stringify(next));
    setError("");
  }
  function choose(values: Partial<BookingDraft>) {
    if (editing) setPending((prev) => ({ ...prev, ...values }));
    else change({ time: "", ...values });
  }
  function applyEdit() {
    const validTime =
      service &&
      professional &&
      isAvailable(
        data,
        professional.id,
        choice.date,
        choice.time,
        service.duration,
      );
    change({
      ...choice,
      professionalId: professional?.id || "",
      time: validTime ? choice.time : "",
    });
    navigate(
      !professional ? stepPath(1) : !validTime ? stepPath(2) : stepPath(3),
    );
  }
  useEffect(() => {
    if (state !== "carregando") return;
    const timer = window.setTimeout(clear, 1000);
    return () => window.clearTimeout(timer);
  }, [state, location.search]);
  if (!current) return <Navigate replace to="/estacao11/agendar" />;
  if (index > 0 && !service)
    return <Navigate replace to="/estacao11/agendar" />;
  if (index > 1 && !professional)
    return <Navigate replace to="/estacao11/agendar/profissional" />;
  if (index > 2 && !draft.time)
    return <Navigate replace to="/estacao11/agendar/horario" />;

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!service || !professional) return;
    if (
      !isAvailable(
        data,
        professional.id,
        draft.date,
        draft.time,
        service.duration,
      )
    ) {
      navigate("/estacao11/agendar/confirmar?estado=conflito", {
        replace: true,
      });
      return;
    }
    const fields = new FormData(event.currentTarget);
    const client = data.profile ?? {
      name: String(fields.get("name")).trim(),
      email: String(fields.get("email")).trim().toLowerCase(),
      phone: String(fields.get("phone")).trim(),
    };
    if (!client.name) {
      setError("Informe seu nome.");
      return;
    }
    const id = "AG-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const saved = update((previous) => ({
      ...previous,
      profile: client,
      bookings: [
        ...previous.bookings,
        {
          id,
          service,
          professionalId: professional.id,
          professionalName: professional.name,
          date: draft.date,
          time: draft.time,
          client,
          status: "Confirmado",
          paid: false,
        },
      ],
    }));
    if (!saved) {
      navigate("/estacao11/agendar/confirmar?estado=erro");
      return;
    }
    sessionStorage.removeItem(draftKey);
    navigate(`/estacao11/meus-agendamentos/${id}/confirmado`, {
      replace: true,
    });
  }

  const actions = (
    <div className="booking-actions">
      <Button
        disabled={
          state === "carregando" ||
          ![service, professional, choice.time, true][index]
        }
        onClick={() =>
          editing
            ? applyEdit()
            : navigate(
                index === 3
                  ? (data.profile ? "/estacao11/agendar/confirmar" : "/estacao11/entrar?voltar=/estacao11/agendar/confirmar")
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
        <ButtonLink
          to={editing ? stepPath(3) : stepPath(index - 1)}
          variant="secondary"
        >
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
    const messages = [
      [
        "Não foi possível carregar os serviços",
        "Tente novamente para consultar os serviços e preços.",
        "Recarregar serviços",
        "Voltar ao início",
        "/estacao11",
      ],
      [
        "Não foi possível carregar a equipe",
        "Sua seleção continua salva. Tente carregar os profissionais novamente.",
        "Recarregar profissionais",
        "Trocar serviço",
        stepPath(0),
      ],
      [
        "Não foi possível consultar as vagas",
        "Os serviços e o profissional continuam selecionados. Tente consultar o mesmo dia novamente.",
        "Consultar novamente",
        "Trocar profissional",
        stepPath(1),
      ],
      [
        "A reserva ainda não foi confirmada",
        "Suas escolhas foram mantidas. Confira os dados e tente confirmar novamente.",
        "Voltar à confirmação",
        "Alterar horário",
        stepPath(2),
      ],
    ];
    const [title, description, button, secondary, to] =
      state === "sessao"
        ? [
            "Sua sessão expirou",
            "Entre novamente para continuar de onde parou. Suas escolhas foram mantidas.",
            "Entrar e retomar",
            "Voltar ao resumo",
            stepPath(3),
          ]
        : state === "conflito"
          ? [
              "Esse horário não está disponível",
              "Escolha outra vaga deste profissional ou consulte outro dia. Suas outras escolhas continuam salvas.",
              "Ver outras datas",
              "Voltar ao resumo",
              stepPath(3),
            ]
          : messages[index];
    return (
      <div className="page-container flow-page">
        <PageHeading
          title={
            state === "sessao"
              ? "Entre novamente"
              : state === "conflito"
                ? "Escolha outro horário"
                : current.title
          }
        />
        <Feedback
          error
          title={title}
          description={description}
          primary={[
            button,
            state === "sessao"
              ? "/estacao11/entrar?voltar=/estacao11/agendar/confirmar"
              : state === "conflito"
                ? stepPath(2)
                : clear,
          ]}
          secondary={[secondary, to]}
        >
          {service && (
            <p>
              {[service.title, professional?.name, choice.time]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </Feedback>
      </div>
    );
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
                ? [
                    "Alterar serviços",
                    "Alterar profissional",
                    "Alterar horário",
                  ][index]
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
              <p>
                Carregando {["serviços", "profissionais", "horários"][index]}…
              </p>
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
                      onChange={() => choose({ serviceIds: toggleService(choice.serviceIds, item.id) })}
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
          {index === 3 && (!confirming || !data.profile) && (
            <BookingSummary {...summary} edit />
          )}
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
                  {error}{" "}
                  <Link to="/estacao11/agendar/horario">Trocar horário</Link>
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
                <Field
                  label="Nome completo"
                  name="name"
                  autoComplete="name"
                  required
                />
                <Field
                  label="E-mail"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                />
                <Field
                  label="Telefone"
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  required
                />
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
                    {error}{" "}
                    <Link to="/estacao11/agendar/horario">Trocar horário</Link>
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
