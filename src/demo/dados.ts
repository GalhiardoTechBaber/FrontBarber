import { professionals } from "../features/profissionais/demo/professionals";
import { dayAfter, today } from "../lib/datas";
import { services } from "./servicos";
import { type DemoData } from "./tipos";

export function nextWorkingDay() {
  const next = dayAfter(today(), 1);
  return new Date(next + "T12:00:00Z").getUTCDay() === 0 ? dayAfter(next, 1) : next;
}
const firstDate =
  new Date(today() + "T12:00:00Z").getUTCDay() === 0 ? dayAfter(today(), 1) : today();
export const seed: DemoData = {
  profile: {
    name: "Gabriel Farina",
    email: "gabriel@email.com",
    phone: "(11) 99999-9999",
  },
  admin: false,
  worker: null,
  services: [...services],
  professionals,
  settings: {
    name: "Barbearia Estação 11",
    phone: "(11) 3333-1212",
    address: "Rua Augusta, 1200 · São Paulo",
    open: "09:00",
    close: "19:00",
    days: ["1", "2", "3", "4", "5", "6"],
  },
  hoursConfigured: true,
  bookings: [
    {
      id: "AG-1021",
      service: services[2],
      professionalId: "lucas",
      professionalName: "Lucas Almeida",
      date: firstDate,
      time: "11:00",
      client: { name: "Pedro Silva", email: "pedro@example.com" },
      status: "Confirmado",
      paid: false,
    },
    {
      id: "AG-1022",
      service: services[1],
      professionalId: "bruno",
      professionalName: "Bruno Santos",
      date: firstDate,
      time: "11:30",
      client: { name: "João Pereira", email: "joao@example.com" },
      status: "Confirmado",
      paid: false,
    },
    {
      id: "AG-1023",
      service: services[0],
      professionalId: "rafael",
      professionalName: "Rafael Costa",
      date: firstDate,
      time: "12:00",
      client: { name: "Matheus Souza", email: "matheus@example.com" },
      status: "Confirmado",
      paid: false,
    },
  ],
};
export const emptyShop: DemoData = {
  ...seed,
  admin: true,
  bookings: [],
  services: [],
  professionals: [],
  hoursConfigured: false,
};
