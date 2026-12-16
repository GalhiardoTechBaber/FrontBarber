import { useState } from "react";
import { Link } from "react-router-dom";
import { raiz } from "../../app/loja";
import { useLoja } from "../../app/useLoja";
import { Formulario, Campo } from "../../components/Formulario";
import { Panel, PasswordField } from "../../components/FrontUI";
import { BotaoGoogle } from "./BotaoGoogle";
import { type Papel } from "./sessao";
import { type ModoAcesso, useAcesso } from "./useAcesso";

export function Acesso({
  modo,
  papel = "cliente",
  voltarParaAgenda = false,
}: {
  modo: ModoAcesso;
  papel?: Papel;
  voltarParaAgenda?: boolean;
}) {
  const [perfilEmail] = useState(() =>
    modo === "redefinir"
      ? new URLSearchParams(location.hash.slice(1)).get("tipo")
      : new URLSearchParams(location.search).get("tipo"),
  );
  const equipeEmail = papel === "equipe" || perfilEmail === "equipe";

  const { enviado, enviar, entrarCliente, novaSenha } = useAcesso(modo, papel, voltarParaAgenda);
  const cadastro = modo === "cadastro",
    recuperar = modo === "recuperar",
    reset = modo === "redefinir",
    confirmar = modo === "confirmar",
    reenviar = modo === "reenviar",
    alterar = modo === "alterar";
  const titulo = {
    entrar: papel === "cliente" ? "Entrar como cliente" : "Entrar na área da equipe",
    cadastro: "Criar conta",
    recuperar: "Recuperar senha",
    redefinir: "Redefinir senha",
    confirmar: "Confirmar e-mail e definir senha",
    reenviar: "Reenviar confirmação",
    alterar: "Alterar senha",
  }[modo];

  const googleId = useLoja().catalogo.googleClientId;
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
        {cadastro && !enviado && <p>Você vai receber um link por e-mail para definir sua senha.</p>}
        {enviado ? (
          <p role="status">
            {confirmar
              ? "E-mail confirmado. Entre com a senha que você escolheu."
              : cadastro || reenviar
                ? "Confira sua caixa de entrada e o spam. Se o endereço precisar de confirmação, enviaremos um link válido por 30 minutos."
                : reset || alterar
                  ? "Senha alterada. Entre com a nova senha."
                  : "Se a conta existir, você receberá as instruções por e-mail."}
          </p>
        ) : (
          <Formulario botao={titulo} enviar={enviar}>
            {cadastro && (
              <>
                <Campo nome="nome" titulo="Nome completo" />
                <Campo nome="telefone" titulo="Telefone" tipo="tel" />
              </>
            )}
            {!novaSenha && <Campo nome="email" titulo="E-mail" tipo="email" />}
            {alterar && <PasswordField name="atual" label="Senha atual" />}
            {recuperar ? (
              <label className="field">
                Conta
                <select name="tipo" defaultValue={equipeEmail ? "equipe" : "cliente"}>
                  <option value="cliente">Cliente</option>
                  <option value="equipe">Equipe</option>
                </select>
              </label>
            ) : (
              (modo === "entrar" || novaSenha) && (
                <PasswordField
                  name="senha"
                  label={novaSenha ? "Nova senha" : "Senha"}
                  minLength={novaSenha ? 12 : undefined}
                />
              )
            )}
            {novaSenha && (
              <PasswordField
                name="confirmar"
                label="Confirme a senha (mínimo 12 caracteres)"
                minLength={12}
              />
            )}
          </Formulario>
        )}
        {!enviado && split && googleId && (
          <BotaoGoogle clientId={googleId} entrar={entrarCliente} />
        )}
        <nav className="form-stack" aria-label="Opções de acesso">
          {modo !== "entrar" && (
            <Link className="text-link" to={raiz + (equipeEmail ? "/admin/entrar" : "/entrar")}>
              Entrar
            </Link>
          )}
          {!cadastro && papel === "cliente" && (
            <Link
              className="text-link"
              to={raiz + "/criar-conta" + (voltarParaAgenda ? "?voltar=agendar" : "")}
            >
              Criar conta
            </Link>
          )}
          {papel === "cliente" && !reenviar && (
            <Link className="text-link" to={raiz + "/reenviar-confirmacao"}>
              Reenviar confirmação de e-mail
            </Link>
          )}
          {!recuperar && (
            <Link
              className="text-link"
              to={raiz + "/recuperar-senha" + (equipeEmail ? "?tipo=equipe" : "")}
            >
              Recuperar senha
            </Link>
          )}
        </nav>
      </Panel>
    </div>
  );
}
