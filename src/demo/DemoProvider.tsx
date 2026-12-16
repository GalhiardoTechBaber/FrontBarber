import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { storageKey, scenarioKey, shopStorage, setupKey, readShop } from "./armazenamento";
import { nextWorkingDay, seed } from "./dados";
import { services } from "./servicos";
import { type DemoData } from "./tipos";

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
  const [key, setKey] = useState(() => sessionStorage.getItem("estacao11-shop") || storageKey);
  const [data, setData] = useState(() => readShop(key));
  const snapshot = useRef(data);
  function startScenario(variant = "") {
    if (key !== scenarioKey) sessionStorage.setItem("estacao11-shop-anterior", key);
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
    const previous = sessionStorage.getItem("estacao11-shop-anterior") || storageKey;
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
  return data.bookings.filter((item) => item.client.email === data.profile?.email);
}
