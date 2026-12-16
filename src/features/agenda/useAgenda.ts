import { useState, useEffect } from "react";
import { useConsulta } from "../../lib/useConsulta";
import type { Ficha } from "../agendamento/tipos";
import { rotaAgendamentos } from "../agendamento/api";
import type { Papel } from "../auth/sessao";

type ConsultaAgenda = { id?: string; dia?: string; status: string; papel: Papel };
export function useAgenda({ id, dia, status, papel }: ConsultaAgenda) {
  const [versao, setVersao] = useState(0);
  const rota = rotaAgendamentos(papel);
  const params = new URLSearchParams();
  if (dia !== undefined) {
    params.set("de", dia);
    params.set("ate", dia);
  }
  if (papel === "equipe" && status) params.set("status", status);
  const { data, erro } = useConsulta<Ficha | Ficha[]>(
    rota + (id ? "/" + id : "?" + params),
    papel,
    versao,
  );
  const diaria = dia !== undefined;
  useEffect(() => {
    if (!diaria) return;
    const refresh = () => {
      if (!document.hidden) setVersao((n) => n + 1);
    };
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [diaria]);

  return { data, erro, rota, atualizar: () => setVersao((n) => n + 1) };
}
