import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { definirSenhaPeloLink } from "./recuperacao";
import { raiz } from "../../app/loja";
import { valor } from "../../components/Formulario";
import { consultar } from "../../lib/consultar";
import { type Papel, definirSessao } from "./sessao";

export type ModoAcesso =
  "entrar" | "cadastro" | "recuperar" | "redefinir" | "confirmar" | "reenviar" | "alterar";
export function useAcesso(modo: ModoAcesso, papel: Papel, voltarParaAgenda: boolean) {
  const nav = useNavigate(),
    [enviado, setEnviado] = useState(false);
  const novaSenha = modo === "redefinir" || modo === "confirmar" || modo === "alterar";
  const entrarCliente = useCallback(async () => {
    await consultar("/clientes/me", "cliente");
    definirSessao("cliente", true);
    nav(
      raiz +
        (voltarParaAgenda || new URLSearchParams(location.search).get("voltar") === "agendar"
          ? "/agendar"
          : "/meus-agendamentos"),
    );
  }, [nav, voltarParaAgenda]);

  async function enviar(f: FormData) {
    const email = valor(f, "email"),
      senha = valor(f, "senha");
    if (novaSenha && senha !== valor(f, "confirmar"))
      throw new Error("As senhas precisam ser iguais.");
    switch (modo) {
      case "alterar":
        await consultar("/auth/alterar-senha", papel, "POST", {
          tipo: papel,
          senhaAtual: valor(f, "atual"),
          senha,
        });
        definirSessao(papel, false);
        nav(papel === "equipe" ? raiz + "/admin/entrar" : raiz + "/entrar", { replace: true });
        return;
      case "reenviar":
        await consultar("/auth/reenviar-confirmacao", undefined, "POST", { email });
        break;
      case "recuperar":
        await consultar("/auth/recuperar", undefined, "POST", { email, tipo: valor(f, "tipo") });
        break;
      case "redefinir":
      case "confirmar":
        await definirSenhaPeloLink(modo, senha);
        break;
      case "entrar":
      case "cadastro": {
        const path =
          modo === "cadastro" ? "/clientes" : papel === "cliente" ? "/clientes/login" : "/login";
        await consultar(path, undefined, "POST", {
          email,
          senha,
          nome: valor(f, "nome"),
          telefone: valor(f, "telefone"),
        });
        if (modo === "entrar") return abrirArea();
        break;
      }
    }
    setEnviado(true);
  }
  async function abrirArea() {
    if (papel === "equipe") {
      const me = await consultar<{ papel: string }>("/gestao/me", "equipe");
      definirSessao("equipe", true);
      nav(me.papel === "gestor" ? raiz + "/admin" : "/profissional");
    } else {
      await entrarCliente();
    }
  }
  return { enviado, enviar, entrarCliente, novaSenha };
}
