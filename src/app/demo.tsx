import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  professionals,
  type Professional,
} from "../features/profissionais/professionals";
import { additionalServices, services, type BookedServices, type Service } from "../features/servicos/services";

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
export const dateKey = (date: Date) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(
    date,
  );
export function dayAfter(key: string, days: number) {
  const date = new Date(key + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
export function validDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
export const today = () => dateKey(new Date());
export function formatDate(key: string, short = false) {
  const value = new Intl.DateTimeFormat("pt-BR", {
    weekday: short ? "short" : "long",
    day: "numeric",
    month: short ? "short" : "long",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(key + "T12:00:00Z"));
  return value.charAt(0).toUpperCase() + value.slice(1);
}
export const minutes = (time: string) =>
  Number(time.split(":")[0]) * 60 + Number(time.split(":")[1]);
export function formatTime(total: number) {
  return (
    String(Math.floor(total / 60)).padStart(2, "0") +
    ":" +
    String(total % 60).padStart(2, "0")
  );
}
export function hoursFor(data: DemoData, date: string, duration = 30) {
  if (
    !data.hoursConfigured ||
    !data.settings.days.includes(
      String(new Date(date + "T12:00:00Z").getUTCDay()),
    )
  )
    return [];
  const slots: string[] = [];
  for (
    let start = minutes(data.settings.open);
    start + duration <= minutes(data.settings.close);
    start += 30
  ) {
    const { breakStart, breakEnd } = data.settings;
    if (
      breakStart &&
      breakEnd &&
      start < minutes(breakEnd) &&
      start + duration > minutes(breakStart)
    )
      continue;
    slots.push(formatTime(start));
  }
  return slots;
}
export function isAvailable(
  data: DemoData,
  professionalId: string,
  date: string,
  time: string,
  duration: number,
  ignoreId?: string,
) {
  if (date < today() || !hoursFor(data, date, duration).includes(time))
    return false;
  if (date === today()) {
    const now = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "America/Sao_Paulo",
    }).format(new Date());
    if (time <= now) return false;
  }
  const start = minutes(time);
  return !data.bookings.some(
    (item) =>
      item.id !== ignoreId &&
      item.status !== "Cancelado" &&
      item.professionalId === professionalId &&
      item.date === date &&
      start < minutes(item.time) + item.service.duration &&
      minutes(item.time) < start + duration,
  );
}

function nextWorkingDay() {
  const next = dayAfter(today(), 1);
  return new Date(next + "T12:00:00Z").getUTCDay() === 0
    ? dayAfter(next, 1)
    : next;
}
const firstDate =
  new Date(today() + "T12:00:00Z").getUTCDay() === 0
    ? dayAfter(today(), 1)
    : today();
const seed: DemoData = {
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
const storageKey = "estacao11-demo-v1";
const scenarioKey = "estacao11-cenario";
const shopStorage = (key: string) =>
  key === scenarioKey ? sessionStorage : localStorage;
const setupKey = "estacao11-primeira-configuracao";
const emptyShop: DemoData = {
  ...seed,
  admin: true,
  bookings: [],
  services: [],
  professionals: [],
  hoursConfigured: false,
};

function readShop(key: string) {
  try {
    const saved = shopStorage(key).getItem(key);
    if (saved) {
      const data = JSON.parse(saved) as DemoData;
      if (key === storageKey) {
        const missing = additionalServices.filter((item) =>
          !data.services.some((s) => s.id === item.id || s.title.trim().toLowerCase() === item.title.toLowerCase()),
        );
        data.services = [...data.services, ...missing];
      }
      return data;
    }
  } catch {
    /* Use the local demonstration if storage is unavailable. */
  }
  return key === setupKey ? emptyShop : seed;
}
const DemoContext = createContext<{
  data: DemoData;
  openShop: (setup: boolean) => void;
  setupShop: boolean;
  scenario: boolean;
  draftKey: string;
  startScenario: (variant?: string) => void;
  leaveScenario: () => void;
  update: (change: (current: DemoData) => DemoData) => boolean;
} | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [key, setKey] = useState(
    () => sessionStorage.getItem("estacao11-shop") || storageKey,
  );
  const [data, setData] = useState(() => readShop(key));
  const snapshot = useRef(data);
  function startScenario(variant = "") {
    if (key !== scenarioKey)
      sessionStorage.setItem("estacao11-shop-anterior", key);
    const date = nextWorkingDay();
    const data: DemoData = {
      ...seed,
      admin: true,
      bookings: [...seed.bookings],
    };
    if (variant === "sem-servicos") data.services = [];
    if (variant === "sem-equipe") data.professionals = [];
    if (variant === "sem-reservas") data.bookings = [];
    if (variant === "dia-fechado") {
      const weekday = String(new Date(date + "T12:00:00Z").getUTCDay());
      data.settings = {
        ...seed.settings,
        days: seed.settings.days.filter((day) => day !== weekday),
      };
    }
    if (variant === "reserva")
      data.bookings = [
        {
          ...seed.bookings[0],
          id: "AG-DEMO",
          service: services[0],
          date,
          time: "10:30",
          professionalId: "rafael",
          professionalName: "Rafael Costa",
          client: seed.profile!,
        },
      ];
    if (variant === "visitante") data.profile = null;
    if (variant === "sem-agencia") data.admin = false;
    sessionStorage.setItem(scenarioKey, JSON.stringify(data));
    sessionStorage.setItem("estacao11-shop", scenarioKey);
    sessionStorage.setItem(
      scenarioKey + "-draft",
      JSON.stringify({
        serviceIds: ["corte"],
        professionalId: "rafael",
        date,
        time: "10:30",
      }),
    );
    snapshot.current = data;
    setKey(scenarioKey);
    setData(data);
  }
  function leaveScenario() {
    const previous =
      sessionStorage.getItem("estacao11-shop-anterior") || storageKey;
    sessionStorage.setItem("estacao11-shop", previous);
    snapshot.current = readShop(previous);
    setKey(previous);
    setData(snapshot.current);
  }
  function openShop(setup: boolean) {
    const nextKey = setup ? setupKey : storageKey;
    sessionStorage.setItem("estacao11-shop", nextKey);
    const next = { ...readShop(nextKey), admin: true };
    localStorage.setItem(nextKey, JSON.stringify(next));
    snapshot.current = next;
    setKey(nextKey);
    setData(next);
  }
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.storageArea === localStorage && event.key === key) {
        snapshot.current = readShop(key);
        setData(snapshot.current);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);
  function update(change: (current: DemoData) => DemoData) {
    const next = change(snapshot.current);
    try {
      shopStorage(key).setItem(key, JSON.stringify(next));
    } catch {
      return false;
    }
    snapshot.current = next;
    setData(next);
    return true;
  }
  return (
    <DemoContext.Provider
      value={{
        data,
        update,
        openShop,
        setupShop: key === setupKey,
        draftKey: key === storageKey ? "estacao11-draft" : key + "-draft",
        scenario: key === scenarioKey,
        startScenario,
        leaveScenario,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("DemoProvider ausente");
  return value;
}
export function useClientBookings() {
  const { data } = useDemo();
  return data.bookings.filter(
    (item) => item.client.email === data.profile?.email,
  );
}
