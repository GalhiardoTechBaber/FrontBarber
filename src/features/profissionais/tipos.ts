import { type Horario } from "../configuracoes/tipos";

export type Profissional = {
  id: string;
  nome: string;
  email: string;
  especialidade: string;
  servicos: string[];
  ativo: boolean;
  foto_path?: string;
  horarios: Horario[];
};
