import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useScreenState } from "../../../components/Feedback";
import { useDemo } from "../../../demo/DemoProvider";

export type Mode =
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
  login: ["Bom ter você de volta", "Entre para acessar os serviços e seus agendamentos."],
  signup: ["Crie sua conta", "Seu próximo atendimento começa aqui."],
  recover: ["Recupere sua senha", "Informe o e-mail associado à sua conta."],
  sent: [
    "Confira seu e-mail",
    "Esta demonstração não envia mensagens. Abra a prévia para continuar.",
  ],
  email: ["E-mail de recuperação", "Prévia do e-mail enviado pela Barbearia Estação 11."],
  reset: ["Crie uma nova senha", "Escolha a senha que vai usar no próximo acesso."],
  expired: ["Link de recuperação expirado", "Solicite um novo link para recuperar sua senha."],
  resetDone: ["Senha redefinida", "Você concluiu a simulação de recuperação de senha."],
  admin: ["Acesso da equipe", "Entre para acessar a agenda e gerenciar a barbearia."],
  worker: ["Área do profissional", "Entre para acompanhar seus serviços e comissões."],
};
export function useDemoAccess({ mode }: { mode: Mode }) {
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
  const returnQuery = fromBooking ? "?" + new URLSearchParams({ voltar: bookingReturn }) : "";
  const reservationCopy: Partial<Record<Mode, [string, string]>> = {
    login: ["Entre para confirmar", "Suas escolhas estão salvas. Entre para concluir a reserva."],
    signup: ["Crie sua conta", "Suas escolhas estão salvas. Crie a conta para concluir a reserva."],
    recover: ["Recupere seu acesso", "Informe seu e-mail para receber instruções."],
  };
  const [title, description] = (fromBooking && reservationCopy[mode]) || copy[mode];
  const split = ["login", "signup", "recover"].includes(mode);
  const formVisible = ["login", "signup", "recover", "reset", "admin", "worker"].includes(mode);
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
    if (!update((current) => ({ ...current, worker: id }))) {
      setError("Não foi possível entrar. Tente novamente.");
      return;
    }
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
      if (!update((current) => ({ ...current, admin: true }))) {
        setError("Não foi possível entrar. Tente novamente.");
        return;
      }
      navigate("/estacao11/admin");
      return;
    }
    if (mode === "worker") {
      const worker = data.professionals.find((pro) => pro.active && pro.email === email);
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
    if (!update((current) => ({ ...current, profile: { name, email, phone } }))) {
      setError("Não foi possível salvar o acesso. Tente novamente.");
      return;
    }
    setPhase("loading");
  }

  return {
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
  };
}
