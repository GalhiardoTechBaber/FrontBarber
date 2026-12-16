import { type Professional } from "../features/profissionais/demo/professionals";
import { type Service, type BookedServices } from "../features/servicos/services";

export type Profile = { name: string; email: string; phone?: string };
export type Booking = {
  id: string;
  service: BookedServices;
  professionalId: string;
  professionalName: string;
  date: string;
  time: string;
  client: Profile;
  status: "Confirmado" | "Concluído" | "Cancelado";
  paid: boolean;
};
type Settings = {
  name: string;
  phone: string;
  address: string;
  open: string;
  close: string;
  days: string[];
  breakStart?: string;
  breakEnd?: string;
};
export type DemoData = {
  profile: Profile | null;
  admin: boolean;
  worker: string | null;
  bookings: Booking[];
  services: Service[];
  professionals: Professional[];
  settings: Settings;
  hoursConfigured: boolean;
};
