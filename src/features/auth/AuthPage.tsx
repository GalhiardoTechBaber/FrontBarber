import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDemo } from "../../app/demo";
import { useScreenState } from "../../components/Feedback";
import { ButtonLink } from "../../components/ButtonLink";
import { Button, Field, Panel, PasswordField } from "../../components/FrontUI";

type Mode =
  | "login"
  | "signup"
  | "recover"
  | "sent"
  | "email"
  | "reset"
  | "expired"
  | "resetDone"
  | "admin"
  | "worker";
const copy: Record<Mode, [string, string]> = {
  login: [
    "Bom ter você de volta",
    "Entre para acessar os serviços e seus agendamentos.",
  ],
  signup: ["Crie sua conta", "Seu próximo atendimento começa aqui."],
  recover: ["Recupere sua senha", "Informe o e-mail associado à sua conta."],
  sent: [
    "Confira seu e-mail",
    "Esta demonstração não envia mensagens. Abra a prévia para continuar.",
  ],
  email: [
    "E-mail de recuperação",
    "Prévia do e-mail enviado pela Barbearia Estação 11.",
  ],
  reset: [
    "Crie uma nova senha",
    "Escolha a senha que vai usar no próximo acesso.",
  ],
  expired: [
    "Link de recuperação expirado",
    "Solicite um novo link para recuperar sua senha.",
  ],
  resetDone: [
    "Senha redefinida",
    "Você concluiu a simulação de recuperação de senha.",
  ],
  admin: [
    "Acesso da equipe",
    "Entre para acessar a agenda e gerenciar a barbearia.",
  ],
  worker: [
    "Área do profissional",
    "Entre para acompanhar seus serviços e comissões.",
  ],
};
export function AuthPage({ mode }: { mode: Mode }) {
  const { data, update, openShop } = useDemo();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { state, clear } = useScreenState();
  const [phase, setPhase] = useState<"form" | "loading" | "success">("form");
  const [error, setError] = useState("");
  const bookingReturn = "/estacao11/agendar/confirmar";
  const fromBooking = [bookingReturn, "/agendar/confirmar"].some(
    (path) => path === params.get("voltar"),
  );
  const returnTo = fromBooking ? bookingReturn : "/estacao11";
  const returnQuery = fromBooking
    ? "?" + new URLSearchParams({ voltar: bookingReturn })
    : "";
  const reservationCopy: Partial<Record<Mode, [string, string]>> = {
    login: [
      "Entre para confirmar",
      "Suas escolhas estão salvas. Entre para concluir a reserva.",
    ],
    signup: [
      "Crie sua conta",
      "Suas escolhas estão salvas. Crie a conta para concluir a reserva.",
    ],
    recover: [
      "Recupere seu acesso",
      "Informe seu e-mail para receber instruções.",
    ],
  };
  const [title, description] =
    (fromBooking && reservationCopy[mode]) || copy[mode];
  const split = ["login", "signup", "recover"].includes(mode);
  const formVisible = [
    "login",
    "signup",
    "recover",
    "reset",
    "admin",
    "worker",
  ].includes(mode);
  useEffect(() => {
    if (phase === "form") return;
    const timer = window.setTimeout(
      () => {
        if (phase === "loading") setPhase("success");
        else navigate(returnTo, { replace: true });
      },
      phase === "loading" ? 350 : 1000,
    );
    return () => window.clearTimeout(timer);
  }, [phase, returnTo, navigate]);
  function enterWorker(id: string) {
    if (!update((current) => ({ ...current, worker: id }))) { setError("Não foi possível entrar. Tente novamente."); return; }
    navigate("/estacao11/profissional/resultados");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "")
      .toLowerCase()
      .trim();
    if (
      (mode === "signup" || mode === "reset") &&
      form.get("password") !== form.get("confirmation")
    ) {
      setError("As senhas precisam ser iguais.");
      return;
    }
    if (state === "erro") {
      setError(
        mode === "recover"
          ? "Não foi possível enviar as instruções. Confira o e-mail e tente novamente."
          : mode === "signup"
            ? "Revise os dados informados e tente novamente."
            : "E-mail ou senha incorretos. Confira os dados e tente novamente.",
      );
      clear();
      return;
    }
    if (mode === "admin") {
      if (!update((current) => ({ ...current, admin: true }))) { setError("Não foi possível entrar. Tente novamente."); return; }
      navigate("/estacao11/admin");
      return;
    }
    if (mode === "worker") {
      const worker = data.professionals.find(
        (pro) => pro.active && pro.email === email,
      );
      if (!worker) {
        setError("Use o e-mail de uma das contas de demonstração.");
        return;
      }
      enterWorker(worker.id);
      return;
    }
    if (mode === "recover") {
      sessionStorage.setItem("estacao11-recover", email);
      navigate("/estacao11/recuperar-senha/enviado" + returnQuery);
      return;
    }
    if (mode === "reset") {
      sessionStorage.removeItem("estacao11-recover");
      navigate("/estacao11/recuperar-senha/concluido" + returnQuery);
      return;
    }
    const name =
      mode === "signup"
        ? String(form.get("name")).trim()
        : email === "gabriel@email.com"
          ? "Gabriel Farina"
          : email.split("@")[0].replace(/[._-]/g, " ");
    if (!name) {
      setError("Informe seu nome.");
      return;
    }
    const phone =
      mode === "signup"
        ? String(form.get("phone")).trim()
        : data.profile?.email === email
          ? data.profile.phone
          : undefined;
    if (
      !update((current) => ({ ...current, profile: { name, email, phone } }))
    ) {
      setError("Não foi possível salvar o acesso. Tente novamente.");
      return;
    }
    setPhase("loading");
  }
  if (phase !== "form")
    return (
      <div className="page-container auth-page">
        <Panel className="auth-form" role="status">
          {phase === "success" && (
            <span className="state-icon">
              <img
                src="/assets/check-circle.svg"
                width="28"
                height="28"
                alt=""
              />
            </span>
          )}
          <h1>
            {phase === "loading"
              ? "Entrando na sua conta"
              : "Você está conectado"}
          </h1>
          <p className="muted">
            {phase === "loading"
              ? "Só um instante."
              : "Sua conta está pronta para agendar."}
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
                <Field
                  label="Nome completo"
                  name="name"
                  autoComplete="name"
                  required
                />
              )}
              {mode !== "reset" && (
                <Field
                  label="E-mail"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={
                    mode === "worker"
                      ? "rafael@estacao11.example"
                      : "gabriel@email.com"
                  }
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
                <Link
                  to={"/estacao11/recuperar-senha" + returnQuery}
                  className="text-link"
                >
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
          <Link
            className="text-link"
            to={"/estacao11/criar-conta" + returnQuery}
          >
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
        {fromBooking && mode === "login" && <Link className="text-link" to={bookingReturn}>Continuar como visitante</Link>}
        {mode === "expired" && <Link className="text-link" to={"/estacao11/entrar" + returnQuery}>Voltar ao login</Link>}
        {fromBooking && (
          <ButtonLink to="/estacao11/agendar/revisao" variant="secondary">
            Voltar ao resumo
          </ButtonLink>
        )}
        {mode === "sent" && (
          <>
            <ButtonLink
              to={"/estacao11/entrar" + returnQuery}
              variant="secondary"
            >
              Voltar ao login
            </ButtonLink>
            <Link
              className="text-link"
              to={"/estacao11/recuperar-senha" + returnQuery}
            >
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
                <Button
                  key={pro.id}
                  variant="secondary"
                  onClick={() => enterWorker(pro.id)}
                >
                  {pro.name}
                </Button>
              ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
