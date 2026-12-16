export const steps = [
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
export const stepPath = (index: number) =>
  steps[index].slug ? "/estacao11/agendar/" + steps[index].slug : "/estacao11/agendar";
