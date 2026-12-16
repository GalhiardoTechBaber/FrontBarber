export type Horario = { dia_semana: number; inicio: string; fim: string };
export type Config = {
  nome: string;
  telefone: string;
  endereco: string;
  fuso: string;
  cor_primaria: string;
  horarios: Horario[];
};
