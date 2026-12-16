import { useEffect, useState } from "react";
import { dominio } from "../../app/loja";
import { consultar } from "../../lib/consultar";
import { type Papel, definirSessao, restaurarPerfis } from "./sessao";

export async function sair(papel: Papel) {
  await consultar("/auth/sair/" + papel, papel, "POST");
  definirSessao(papel, false);
}
export async function restaurarSessoes(signal: AbortSignal) {
  // Remove credenciais de versões anteriores na primeira abertura da aba atualizada.
  sessionStorage.removeItem("agenda:" + dominio);
  sessionStorage.removeItem("cliente:" + dominio);
  const atuais = await consultar<Record<Papel, boolean>>(
    "/auth/sessao",
    undefined,
    "GET",
    undefined,
    signal,
  );
  if (!signal.aborted) restaurarPerfis(atuais);
}

export function useSessao() {
  const [, refresh] = useState(0);
  useEffect(() => {
    const fn = () => refresh((x) => x + 1);
    window.addEventListener("sessao-loja", fn);
    return () => window.removeEventListener("sessao-loja", fn);
  }, []);
  const [sessaoPronta, setSessaoPronta] = useState(false);
  const [erroSessao, setErroSessao] = useState("");
  useEffect(() => {
    const ac = new AbortController();
    restaurarSessoes(ac.signal)
      .then(() => {
        if (!ac.signal.aborted) setSessaoPronta(true);
      })
      .catch((e) => {
        if (!ac.signal.aborted) setErroSessao(e.message);
      });
    return () => ac.abort();
  }, []);
  return { sessaoPronta, erroSessao };
}
