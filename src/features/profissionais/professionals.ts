export type Professional = {
  id: string;
  name: string;
  specialty: string;
  email: string;
  photo?: string;
  rate: number;
  fixed: number;
  active: boolean;
  serviceIds?: string[];
};

export function offersServices(professional: Professional, ids: string[]) {
  const offered = professional.serviceIds;
  return (
    professional.active &&
    (!offered || ids.every((id) => offered.includes(id)))
  );
}

export const professionals: Professional[] = [
  {
    id: "rafael",
    name: "Rafael Costa",
    specialty: "Cortes clássicos e degradê",
    email: "rafael@estacao11.example",
    photo: "rafael.png",
    rate: 40,
    fixed: 1200,
    active: true,
  },
  {
    id: "lucas",
    name: "Lucas Almeida",
    specialty: "Barba e visagismo",
    email: "lucas@estacao11.example",
    photo: "lucas.png",
    rate: 45,
    fixed: 0,
    active: true,
  },
  {
    id: "bruno",
    name: "Bruno Santos",
    specialty: "Corte moderno e acabamento",
    email: "bruno@estacao11.example",
    photo: "bruno.png",
    rate: 35,
    fixed: 1000,
    active: true,
  },
];
