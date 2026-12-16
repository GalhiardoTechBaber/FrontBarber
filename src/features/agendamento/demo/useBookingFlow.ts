import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useScreenState } from "../../../components/Feedback";
import { useDemo } from "../../../demo/DemoProvider";
import { dayAfter, today } from "../../../lib/datas";
import { isAvailable } from "../../agenda/demo/disponibilidade";
import { offersServices } from "../../profissionais/demo/professionals";
import { summarizeServices } from "../../servicos/services";
import { steps, stepPath } from "./etapas";

type BookingDraft = {
  serviceIds: string[];
  professionalId: string;
  date: string;
  time: string;
};

export function useBookingFlow() {
  const { data, update, draftKey } = useDemo();
  const navigate = useNavigate();
  const location = useLocation();
  const { step = "" } = useParams();
  const [draft, setDraft] = useState<BookingDraft>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(draftKey) || "null") as
        (BookingDraft & { serviceId?: string }) | null;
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
  const editing = new URLSearchParams(location.search).get("editar") === "revisao";
  const [pending, setPending] = useState<Partial<BookingDraft>>({});
  useEffect(() => {
    setPending({});
  }, [location.pathname, editing]);
  const choice = editing ? { ...draft, ...pending } : draft;
  const [error, setError] = useState("");
  const index = step === "confirmar" ? 3 : steps.findIndex((item) => item.slug === step);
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
      isAvailable(data, professional.id, choice.date, choice.time, service.duration);
    change({
      ...choice,
      professionalId: professional?.id || "",
      time: validTime ? choice.time : "",
    });
    navigate(!professional ? stepPath(1) : !validTime ? stepPath(2) : stepPath(3));
  }
  useEffect(() => {
    if (state !== "carregando") return;
    const timer = window.setTimeout(clear, 1000);
    return () => window.clearTimeout(timer);
  }, [state, location.search]);
  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!service || !professional) return;
    if (!isAvailable(data, professional.id, draft.date, draft.time, service.duration)) {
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

  return {
    data,
    navigate,
    location,
    draft,
    state,
    clear,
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
  };
}
