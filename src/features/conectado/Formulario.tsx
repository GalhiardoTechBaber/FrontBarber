import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button, Field, Panel } from "../../components/FrontUI";
export function Formulario({
  children,
  enviar,
  botao = "Salvar",
  variant = "primary",
}: {
  children?: ReactNode;
  enviar: (dados: FormData) => Promise<void>;
  botao?: string;
  variant?: "primary" | "secondary" | "danger";
}) {
  const [erro, setErro] = useState(""),
    [ocupado, setOcupado] = useState(false);
  const trava = useRef(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (trava.current) return;
    const dados = new FormData(e.currentTarget);
    trava.current = true;
    setOcupado(true);
    setErro("");
    try {
      await enviar(dados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha na solicitação.");
    } finally {
      trava.current = false;
      setOcupado(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <fieldset className="form-stack" disabled={ocupado}>
        {children}
        {erro && <p className="error-text" role="alert">{erro}</p>}
        <Button type="submit" variant={variant}>{ocupado ? "Aguarde…" : botao}</Button>
      </fieldset>
    </form>
  );
}
export function Campo({
  nome,
  titulo,
  tipo = "text",
  valor,
  obrigatorio = true,
  min,
  step,
}: {
  nome: string;
  titulo: string;
  tipo?: string;
  valor?: string | number;
  obrigatorio?: boolean;
  min?: number;
  step?: string;
}) {
  return (
    <Field
        label={titulo}
        name={nome}
        type={tipo}
        required={obrigatorio}
        defaultValue={valor}
        min={min}
        step={step}
    />
  );
}
export const valor = (f: FormData, k: string) => String(f.get(k) ?? "");
export function Espera({ erro }: { erro?: string }) {
  return erro ? (
    <Panel className="setup-panel" role="alert">
      <strong>Não foi possível carregar</strong>
      <p className="error-text">{erro}</p>
    </Panel>
  ) : (
    <div className="skeleton-list" role="status">
      <p>Carregando…</p>
      <Panel className="skeleton-card"><span /><span /></Panel>
    </div>
  );
}
