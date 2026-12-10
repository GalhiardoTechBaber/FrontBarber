import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { consultar, dominio, raiz, definirSessao, type Papel } from "./loja";
import { Campo, Formulario, valor } from "./Formulario";
import { Panel, PasswordField } from "../../components/FrontUI";
export function Acesso({
  modo,
  papel = "cliente",
  voltarParaAgenda = false,
}: {
  modo: "entrar" | "cadastro" | "recuperar" | "redefinir";
  papel?: Papel;
  voltarParaAgenda?: boolean;
}) {
  const nav = useNavigate(),
    [enviado, setEnviado] = useState(false);
  const cadastro = modo === "cadastro",
    recuperar = modo === "recuperar",
    reset = modo === "redefinir";
  const titulo = cadastro
    ? "Criar conta"
    : recuperar
      ? "Recuperar senha"
      : reset
        ? "Redefinir senha"
        : papel === "cliente"
          ? "Entrar como cliente"
          : "Entrar na área da equipe";
  const split = papel === "cliente" && (cadastro || modo === "entrar");
  return (
    <div className={`page-container auth-page ${split ? "auth-split" : ""}`}>
      {split && (
        <aside className="auth-hero">
          <h2>Seu próximo horário começa aqui.</h2>
          <p>Reserve um horário e acompanhe seus atendimentos.</p>
        </aside>
      )}
      <Panel className="auth-form">
      <h1>{titulo}</h1>
      {enviado ? (
        <p role="status">
          {reset
            ? "Senha alterada. Entre com a nova senha."
            : "Se a conta existir, você receberá as instruções por e-mail."}
        </p>
      ) : (
        <Formulario
          botao={titulo}
          enviar={async (f) => {
            const email = valor(f, "email"),
              senha = valor(f, "senha");
            if ((reset || cadastro) && senha !== valor(f, "confirmar"))
              throw new Error("As senhas precisam ser iguais.");
            if (recuperar) {
              await consultar("/auth/recuperar", undefined, "POST", {
                email,
                tipo: valor(f, "tipo"),
              });
              setEnviado(true);
              return;
            }
            if (reset) {
              const params = new URLSearchParams(location.hash.slice(1));
              if (params.get("dominio") !== dominio || !params.get("token"))
                throw new Error("Abra o link enviado para esta barbearia.");
              await consultar("/auth/redefinir", undefined, "POST", {
                token: params.get("token"),
                senha,
              });
              setEnviado(true);
              return;
            }
            const path = cadastro
              ? "/clientes"
              : papel === "cliente"
                ? "/clientes/login"
                : "/login";
            await consultar(
              path,
              undefined,
              "POST",
              {
                email,
                senha,
                nome: valor(f, "nome"),
                telefone: valor(f, "telefone"),
              },
            );
            if (papel === "equipe") {
              const me = await consultar<{ papel: string }>(
                "/gestao/me",
                "equipe",
              );
              definirSessao("equipe", true);
              nav(me.papel === "gestor" ? raiz + "/admin" : "/profissional");
            } else {
              await consultar("/clientes/me", "cliente");
              definirSessao("cliente", true);
              nav(raiz + (voltarParaAgenda || new URLSearchParams(location.search).get("voltar") === "agendar" ? "/agendar" : "/meus-agendamentos"));
            }
          }}
        >
          {cadastro && (
            <>
              <Campo nome="nome" titulo="Nome completo" />
              <Campo nome="telefone" titulo="Telefone" tipo="tel" />
            </>
          )}
          {!reset && <Campo nome="email" titulo="E-mail" tipo="email" />}
          {recuperar ? (
            <label className="field">
              Conta
              <select name="tipo" defaultValue={papel}>
                <option value="cliente">Cliente</option>
                <option value="equipe">Equipe</option>
              </select>
            </label>
          ) : (
            <PasswordField name="senha" minLength={reset || cadastro ? 12 : undefined} />
          )}
          {(reset || cadastro) && (
            <PasswordField
              name="confirmar"
              label="Confirme a senha (mínimo 12 caracteres)"
              minLength={12}
            />
          )}
        </Formulario>
      )}
      <nav className="form-stack" aria-label="Opções de acesso">
        {modo !== "entrar" && <Link className="text-link" to={raiz + "/entrar"}>Entrar</Link>}
        {!cadastro && papel === "cliente" && <Link className="text-link" to={raiz + "/criar-conta" + (voltarParaAgenda ? "?voltar=agendar" : "")}>Criar conta</Link>}
        {!recuperar && <Link className="text-link" to={raiz + "/recuperar-senha"}>Recuperar senha</Link>}
      </nav>
      </Panel>
    </div>
  );
}
