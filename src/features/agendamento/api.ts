import { consultar } from "../../lib/consultar";
import type { Papel } from "../auth/sessao";

export function rotaAgendamentos(papel: Papel) {
  return papel === "equipe" ? "/gestao/agendamentos" : "/clientes/me/agendamentos";
}

export function consultarHorarios(
  dia: string,
  profissionalId: string,
  servicoIds: string[],
  signal: AbortSignal,
) {
  const params = new URLSearchParams({ dia, profissionalId, servicoIds: servicoIds.join(",") });
  return consultar<string[]>("/horarios?" + params, undefined, "GET", undefined, signal);
}

type Pedido = {
  nome: string;
  telefone: string;
  inicio: string;
  profissionalId: string;
  servicoIds: string[];
};
export function salvarReserva(papel: Papel, pedido: Pedido, reservaId?: string) {
  const prefixo = rotaAgendamentos(papel);
  const path = reservaId ? prefixo + "/" + reservaId + "/reagendar" : prefixo;
  return consultar<{ id: string }>(path, papel, "POST", pedido);
}
