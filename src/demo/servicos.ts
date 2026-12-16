import { type Service } from "../features/servicos/services";

export const additionalServices: Service[] = [
  {
    id: "pezinho",
    title: "Pezinho",
    description: "Acabamento da nuca e das costeletas.",
    price: 15,
    duration: 10,
  },
  {
    id: "sobrancelha",
    title: "Sobrancelha",
    description: "Alinhamento dos fios e definição do contorno.",
    price: 20,
    duration: 15,
  },
  {
    id: "hidratacao",
    title: "Hidratação",
    description: "Tratamento para maciez e brilho dos fios.",
    price: 40,
    duration: 30,
  },
  {
    id: "luzes",
    title: "Luzes",
    description: "Clareamento de mechas e tonalização.",
    price: 120,
    duration: 90,
  },
  {
    id: "platinado",
    title: "Platinado",
    description: "Descoloração global e tonalização dos fios.",
    price: 180,
    duration: 150,
  },
];

export const services: Service[] = [
  {
    id: "corte",
    title: "Corte masculino",
    description: "Um corte sob medida para o seu estilo.",
    price: 45,
    duration: 30,
  },
  {
    id: "barba",
    title: "Barba completa",
    description: "Desenho, acabamento e toalha quente.",
    price: 35,
    duration: 30,
  },
  {
    id: "corte-barba",
    title: "Corte + barba",
    description: "Sua experiência completa de cuidado.",
    price: 70,
    duration: 60,
  },
  ...additionalServices,
];
