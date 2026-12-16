import { useEffect, useRef, useState } from "react";
import { consultar } from "../../lib/consultar";

type Identidade = {
  initialize(opcoes: { client_id: string; callback: (res: { credential: string }) => void }): void;
  renderButton(el: HTMLElement, opcoes: Record<string, string>): void;
};
declare global {
  interface Window {
    google?: { accounts: { id: Identidade } };
  }
}
let carregando: Promise<Identidade> | undefined;
function carregarGoogle() {
  if (window.google?.accounts.id) return Promise.resolve(window.google.accounts.id);
  carregando ??= new Promise<Identidade>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () =>
      window.google?.accounts.id ? resolve(window.google.accounts.id) : reject();
    script.onerror = () => {
      script.remove();
      reject();
    };
    document.head.append(script);
  }).catch(() => {
    carregando = undefined;
    throw new Error("Não foi possível carregar o botão do Google.");
  });
  return carregando;
}
export function BotaoGoogle({
  clientId,
  entrar,
}: {
  clientId: string;
  entrar: () => Promise<void>;
}) {
  const alvo = useRef<HTMLDivElement>(null);
  const [erro, setErro] = useState("");
  useEffect(() => {
    let ativo = true,
      ocupado = false;
    carregarGoogle()
      .then((id) => {
        if (!ativo || !alvo.current) return;
        id.initialize({
          client_id: clientId,
          callback: async ({ credential }) => {
            if (!ativo || ocupado) return;
            ocupado = true;
            setErro("");
            try {
              await consultar("/clientes/google", undefined, "POST", { credential });
              if (ativo) await entrar();
            } catch (e) {
              if (ativo) setErro(e instanceof Error ? e.message : "Falha ao entrar com Google.");
            } finally {
              ocupado = false;
            }
          },
        });
        id.renderButton(alvo.current, {
          type: "standard",
          text: "continue_with",
          theme: "outline",
          size: "large",
          locale: "pt_BR",
        });
      })
      .catch((e) => {
        if (ativo) setErro(e.message);
      });
    const el = alvo.current;
    return () => {
      ativo = false;
      el?.replaceChildren();
    };
  }, [clientId, entrar]);
  return (
    <div className="form-stack">
      <div ref={alvo} />
      {erro && <p role="alert">{erro}</p>}
    </div>
  );
}
