import { useEffect, useState } from "react";
import { type Papel, versaoSessao } from "../features/auth/sessao";
import { consultar } from "./consultar";

export function useConsulta<T>(path: string, papel?: Papel, versao = 0) {
  const [res, setRes] = useState<{ key: string; data?: T; erro?: string }>();
  const key = JSON.stringify([path, papel, papel && versaoSessao(papel), versao]);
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
