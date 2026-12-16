import { base } from "../app/loja";
import { type Papel, temSessao, definirSessao, versaoSessao } from "../features/auth/sessao";
import { ApiError, api } from "./api";

export async function consultar<T>(
  path: string,
  papel?: Papel,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
) {
  const versao = papel && versaoSessao(papel);
  try {
    const result = await api<T>(base + path, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
    if (
      method !== "GET" &&
      /^\/gestao\/(servicos|profissionais|configuracoes|expediente)(\/|$)/.test(path)
    )
      window.dispatchEvent(new Event("catalogo-alterado"));
    return result;
  } catch (e) {
    if (
      papel &&
      temSessao(papel) &&
      versaoSessao(papel) === versao &&
      e instanceof ApiError &&
      e.status === 401
    )
      definirSessao(papel, false);
    throw e;
  }
}
