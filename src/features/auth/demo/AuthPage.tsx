import { Link } from "react-router-dom";
import { ButtonLink } from "../../../components/ButtonLink";
import { Button, Panel, Field, PasswordField } from "../../../components/FrontUI";

import { type Mode, useDemoAccess } from "./useDemoAccess";

export function AuthPage({ mode }: { mode: Mode }) {
  const {
    data,
    openShop,
    navigate,
    bookingReturn,
    phase,
    error,
    fromBooking,
    returnTo,
    returnQuery,
    title,
    description,
    split,
    formVisible,
    enterWorker,
    submit,
  } = useDemoAccess({ mode });
  if (phase !== "form")
    return (
      <div className="page-container auth-page">
        <Panel className="auth-form" role="status">
          {phase === "success" && (
            <span className="state-icon">
              <img src="/assets/check-circle.svg" width="28" height="28" alt="" />
            </span>
          )}
          <h1>{phase === "loading" ? "Entrando na sua conta" : "Você está conectado"}</h1>
          <p className="muted">
            {phase === "loading" ? "Só um instante." : "Sua conta está pronta para agendar."}
          </p>
          {phase === "success" && (
            <ButtonLink to={returnTo}>
              {fromBooking ? "Voltar à confirmação" : "Continuar"}
            </ButtonLink>
          )}
        </Panel>
      </div>
    );
  const recoveryEmail = sessionStorage.getItem("estacao11-recover");
  return (
    <div className={`page-container auth-page ${split ? "auth-split" : ""}`}>
      {split && (
        <aside className="auth-hero">
          <h2>
            {fromBooking
              ? "Sua reserva está quase pronta."
              : mode === "signup"
                ? "Agende seu próximo atendimento."
                : "Seu próximo horário começa aqui."}
          </h2>
          <p>
            {fromBooking
              ? "Depois de acessar sua conta, você volta ao resumo para confirmar o horário."
              : mode === "signup"
                ? "Crie uma conta para agendar e acompanhar suas reservas em um só lugar."
                : "Entre para reservar um horário e acompanhar seus atendimentos na Estação 11."}
          </p>
        </aside>
      )}
      <Panel className="auth-form">
        <h1>{title}</h1>
        <p className="muted">{description}</p>
        {mode === "reset" && !recoveryEmail ? (
          <ButtonLink to={"/estacao11/recuperar-senha/expirado" + returnQuery}>
            Verificar link
          </ButtonLink>
        ) : (
          formVisible && (
            <form className="form-stack" onSubmit={submit}>
              {mode === "signup" && (
                <Field label="Nome completo" name="name" autoComplete="name" required />
              )}
              {mode !== "reset" && (
                <Field
                  label="E-mail"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={mode === "worker" ? "rafael@estacao11.example" : "gabriel@email.com"}
                  required
                />
              )}
              {mode === "signup" && (
                <Field
                  label="Telefone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="(11) 99999-9999"
                  required
                />
              )}
              {mode !== "recover" && (
                <PasswordField
                  label={mode === "reset" ? "Nova senha" : "Senha"}
                  name="password"
                  autoComplete="off"
                />
              )}
              {(mode === "signup" || mode === "reset") && (
                <>
                  <PasswordField
                    label="Confirme sua senha"
                    name="confirmation"
                    autoComplete="off"
                  />
                  <small className="muted">Use pelo menos 8 caracteres.</small>
                </>
              )}
              {mode === "login" && (
                <Link to={"/estacao11/recuperar-senha" + returnQuery} className="text-link">
                  Esqueci minha senha
                </Link>
              )}
              {error && (
                <p role="alert" className="error-text">
                  {error}
                </p>
              )}
              <Button type="submit">
                {mode === "signup"
                  ? "Criar conta"
                  : mode === "recover"
                    ? "Enviar instruções"
                    : mode === "reset"
                      ? "Salvar nova senha"
                      : "Entrar"}
              </Button>
            </form>
          )
        )}
        {mode === "login" && (
          <Link className="text-link" to={"/estacao11/criar-conta" + returnQuery}>
            Ainda não tem conta? Cadastre-se
          </Link>
        )}
        {(mode === "signup" || mode === "recover" || mode === "resetDone") && (
          <Link className="text-link" to={"/estacao11/entrar" + returnQuery}>
            Voltar para entrar
          </Link>
        )}
        {mode === "sent" && (
          <ButtonLink to={"/estacao11/recuperar-senha/email" + returnQuery}>
            Abrir prévia do e-mail
          </ButtonLink>
        )}
        {mode === "email" && (
          <>
            <div className="info-box">
              <strong>Solicitação de nova senha</strong>
              {recoveryEmail && <p>Para {recoveryEmail}</p>}
            </div>
            <ButtonLink to={"/estacao11/recuperar-senha/nova" + returnQuery}>
              Redefinir senha
            </ButtonLink>
          </>
        )}
        {mode === "expired" && (
          <ButtonLink to={"/estacao11/recuperar-senha" + returnQuery}>
            Solicitar novo link
          </ButtonLink>
        )}
        {fromBooking && mode === "login" && (
          <Link className="text-link" to={bookingReturn}>
            Continuar como visitante
          </Link>
        )}
        {mode === "expired" && (
          <Link className="text-link" to={"/estacao11/entrar" + returnQuery}>
            Voltar ao login
          </Link>
        )}
        {fromBooking && (
          <ButtonLink to="/estacao11/agendar/revisao" variant="secondary">
            Voltar ao resumo
          </ButtonLink>
        )}
        {mode === "sent" && (
          <>
            <ButtonLink to={"/estacao11/entrar" + returnQuery} variant="secondary">
              Voltar ao login
            </ButtonLink>
            <Link className="text-link" to={"/estacao11/recuperar-senha" + returnQuery}>
              Usar outro e-mail
            </Link>
          </>
        )}
        {mode === "admin" && (
          <>
            <Button
              variant="secondary"
              onClick={() => {
                openShop(false);
                navigate("/estacao11/admin");
              }}
            >
              Abrir demonstração
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                openShop(true);
                navigate("/estacao11/admin/configuracoes/inicio");
              }}
            >
              Primeira configuração
            </Button>
          </>
        )}
        {mode === "worker" && (
          <div className="auth-demo">
            <strong>Acesso de demonstração</strong>
            {data.professionals
              .filter((pro) => pro.active)
              .map((pro) => (
                <Button key={pro.id} variant="secondary" onClick={() => enterWorker(pro.id)}>
                  {pro.name}
                </Button>
              ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
