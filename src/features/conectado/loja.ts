import { useEffect, useState } from "react";
import { api, ApiError } from "../../lib/api";
export type Papel = "cliente" | "equipe";
export const dominio =
  import.meta.env.DEV && ["localhost", "127.0.0.1"].includes(location.hostname)
    ? import.meta.env.VITE_BARBEARIA_DOMINIO || location.hostname
    : location.hostname;
export const base = "/lojas/" + encodeURIComponent(dominio);
const chave = (papel: Papel) =>
  (papel === "equipe" ? "agenda:" : "cliente:") + dominio;
export const token = (papel: Papel) =>
  sessionStorage.getItem(chave(papel)) || "";
export function sessao(papel: Papel, valor: string) {
  if (valor) sessionStorage.setItem(chave(papel), valor);
  else sessionStorage.removeItem(chave(papel));
  window.dispatchEvent(new Event("sessao-loja"));
}
export const dinheiro = (valor: number | string) =>
  Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
export const preco = (centavos: number | string) =>
  dinheiro(Number(centavos) / 100);
export async function consultar<T>(
  path: string,
  papel?: Papel,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
) {
  const jwt = papel ? token(papel) : "";
  try {
    const result = await api<T>(base + path, {
      method,
      headers: jwt ? { Authorization: "Bearer " + jwt } : {},
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
    if (
      method !== "GET" &&
      /^\/gestao\/(servicos|profissionais|configuracoes|expediente)(\/|$)/.test(
        path,
      )
    )
      window.dispatchEvent(new Event("catalogo-alterado"));
    return result;
  } catch (e) {
    if (
      papel &&
      jwt &&
      token(papel) === jwt &&
      e instanceof ApiError &&
      e.status === 401
    )
      sessao(papel, "");
    throw e;
  }
}
export function useConsulta<T>(path: string, papel?: Papel, versao = 0) {
  const [res, setRes] = useState<{ key: string; data?: T; erro?: string }>();
  const jwt = papel ? token(papel) : "",
    key = JSON.stringify([path, jwt, versao]);
  useEffect(() => {
    const ac = new AbortController();
    consultar<T>(path, papel, "GET", undefined, ac.signal)
      .then((data) => {
        if (!ac.signal.aborted) setRes({ key, data });
      })
      .catch((e) => {
        if (!ac.signal.aborted) setRes({ key, erro: e.message });
      });
    return () => ac.abort();
  }, [key, path, papel]);
  return res?.key === key ? res : { data: undefined, erro: "" };
}
export const raiz = "/estacao11";
export type Servico = {
  id: string;
  nome: string;
  descricao: string;
  duracao_minutos: number;
  preco_centavos: number;
  ativo: boolean;
  foto_path?: string;
};
export type Horario = { dia_semana: number; inicio: string; fim: string };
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
export type Ficha = {
  id: string;
  profissional_id?: string;
  cliente: string;
  profissional: string;
  status: string;
  pago: boolean;
  total_centavos: string;
  inicio: string;
  fim: string;
  servicos: { id: string; nome: string }[];
};
export type Termos = {
  id: string;
  nome: string;
  atendimentos: number;
  faturamento_centavos: number;
  comissao_centavos: number;
  a_pagar_centavos: number;
  percentual: number;
  fixo_centavos: number;
};
export type Relatorio = {
  profissionais: Termos[];
  totais: {
    faturamento_centavos: number;
    comissao_centavos: number;
    a_pagar_centavos: number;
    saldo_centavos: number;
  };
};
