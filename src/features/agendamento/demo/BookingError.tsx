import { Feedback } from "../../../components/Feedback";
import { PageHeading } from "../../../components/FrontUI";

import { stepPath } from "./etapas";
import { useBookingFlow } from "./useBookingFlow";

export function BookingError({
  state,
  index,
  clear,
  service,
  professional,
  choice,
  current,
}: ReturnType<typeof useBookingFlow>) {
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
          <p>{[service.title, professional?.name, choice.time].filter(Boolean).join(" · ")}</p>
        )}
      </Feedback>
    </div>
  );
}
