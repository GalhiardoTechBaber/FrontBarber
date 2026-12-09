import { useState, type FormEvent } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDemo } from "../../app/demo";
import { ButtonLink } from "../../components/ButtonLink";
import { Button, Field, PageHeading, Panel } from "../../components/FrontUI";

export function AdminSettings({ hours = false }: { hours?: boolean }) {
  const { data, update } = useDemo();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [params, setParams] = useSearchParams();
  const back =
    params.get("origem") === "configuracao"
      ? "/estacao11/admin/configuracoes/inicio"
      : "/estacao11/admin/configuracoes";
  const [error, setError] = useState("");
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const open = String(form.get("open"));
    const close = String(form.get("close"));
    const days = form.getAll("days").map(String);
    const breakStart = String(form.get("breakStart") || "");
    const breakEnd = String(form.get("breakEnd") || "");
    if (hours && (open >= close || !days.length)) {
      setError("Escolha ao menos um dia e confira a abertura e o fechamento.");
      return;
    }
    if (
      hours &&
      (breakStart || breakEnd) &&
      (!breakStart ||
        !breakEnd ||
        breakStart < open ||
        breakEnd > close ||
        breakStart >= breakEnd)
    ) {
      setError(
        "Informe um intervalo dentro do expediente, com início antes do fim.",
      );
      return;
    }
    const name = String(form.get("name") || "").trim(),
      address = String(form.get("address") || "").trim();
    if (!hours && (!name || !address)) {
      setError("Informe o nome e o endereço da barbearia.");
      return;
    }
    const saved =
      params.get("estado") !== "erro-salvar" &&
      update((current) => ({
        ...current,
        hoursConfigured: hours || current.hoursConfigured,
        settings: hours
          ? { ...current.settings, open, close, days, breakStart, breakEnd }
          : {
              ...current.settings,
              name,
              address,
              phone: String(form.get("phone")).trim(),
            },
      }));
    if (!saved) {
      setError(
        "Não foi possível salvar os horários. Confira os dados e tente novamente.",
      );
      return;
    }
    setError("");
    setMessage("Alterações salvas.");
    if (hours) navigate(back);
  }
  return (
    <div className="admin-stack">
      <PageHeading
        title={hours ? "Definir horários de atendimento" : "Configurações"}
      />
      <Panel className="editor-panel">
        <h2>{hours ? "Expediente" : "Dados da barbearia"}</h2>
        <p className="muted">
          {hours
            ? "Defina quando a agenda pode receber reservas."
            : "Informações exibidas para seus clientes."}
        </p>
        <form className="form-stack" onSubmit={save}>
          {hours ? (
            <>
              <fieldset className="days-field">
                <legend>Dias de atendimento</legend>
                {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map(
                  (label, index) => (
                    <label className="check-line" key={label}>
                      <input
                        type="checkbox"
                        name="days"
                        value={index}
                        defaultChecked={data.settings.days.includes(
                          String(index),
                        )}
                      />
                      {label}
                    </label>
                  ),
                )}
              </fieldset>
              <Field
                label="Abertura"
                type="time"
                name="open"
                defaultValue={data.settings.open}
                required
              />
              <Field
                label="Fechamento"
                type="time"
                name="close"
                defaultValue={data.settings.close}
                required
              />
              <div className="filter-row">
                <Field
                  label="Início do intervalo"
                  type="time"
                  name="breakStart"
                  defaultValue={data.settings.breakStart}
                />
                <Field
                  label="Fim do intervalo"
                  type="time"
                  name="breakEnd"
                  defaultValue={data.settings.breakEnd}
                />
              </div>
            </>
          ) : (
            <>
              <Field
                label="Nome da barbearia"
                name="name"
                defaultValue={data.settings.name}
                required
              />
              <Field
                label="Telefone"
                type="tel"
                name="phone"
                defaultValue={data.settings.phone}
                required
              />
              <Field
                label="Endereço"
                name="address"
                defaultValue={data.settings.address}
                required
              />
              <p className="muted">
                Horário de funcionamento · {data.settings.open} às{" "}
                {data.settings.close}
              </p>
            </>
          )}
          {!hours && <div className="info-box"><strong>Políticas de agendamento</strong><p>Consulte a barbearia para confirmar as regras de cancelamento e antecedência.</p></div>}
          {error && (
            <p role="alert" className="error-text">
              {error}
              {params.has("estado") && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    const next = new URLSearchParams(params);
                    next.delete("estado");
                    setParams(next, { replace: true });
                    setError("");
                  }}
                >
                  Voltar ao formulário
                </Button>
              )}
            </p>
          )}
          {message && (
            <p role="status" className="positive">
              {message}
            </p>
          )}
          <Button type="submit">Salvar alterações</Button>
          {hours && (
            <ButtonLink variant="secondary" to={back}>
              Cancelar
            </ButtonLink>
          )}
        </form>
      </Panel>
      {!hours && (
        <div className="filter-row">
          <ButtonLink
            variant="secondary"
            to="/estacao11/admin/configuracoes/horarios"
          >
            Definir horários
          </ButtonLink>
          <ButtonLink
            variant="secondary"
            to="/estacao11/admin/configuracoes/inicio"
          >
            Primeira configuração
          </ButtonLink>
          <ButtonLink variant="secondary" to="/estacao11/admin/comissoes/taxas">
            Configurar comissões
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
