import { dominio } from "../../app/loja";
import { consultar } from "../../lib/consultar";

export async function definirSenhaPeloLink(modo: "confirmar" | "redefinir", senha: string) {
  const params = new URLSearchParams(location.hash.slice(1));
  const token = params.get("token");
  if (params.get("dominio") !== dominio || !token)
    throw new Error("Abra o link enviado para esta barbearia.");
  const caminho = modo === "confirmar" ? "/auth/confirmar-email" : "/auth/redefinir";
  await consultar(caminho, undefined, "POST", { token, senha });
  // O token de uso único sai da barra de endereço depois da confirmação.
  history.replaceState(history.state, "", location.pathname + location.search);
}
