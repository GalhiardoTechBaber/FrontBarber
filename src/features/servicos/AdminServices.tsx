import { useState, type FormEvent } from "react";
import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import { useDemo } from "../../app/demo";
import { Feedback, useScreenState } from "../../components/Feedback";
import { ButtonLink } from "../../components/ButtonLink";
import { Button, Field, PageHeading, Panel } from "../../components/FrontUI";
import { ServiceCard } from "./ServiceCard";

export function AdminServices() {
  const { data } = useDemo();
  const { state, clear } = useScreenState();
  return (
    <div className="admin-stack">
      <PageHeading title="Serviços" />
      {state === "erro" ? (
        <Feedback
          error
          title="Não foi possível carregar os serviços"
          description="Tente novamente. A falha ao carregar não alterou os serviços cadastrados."
          primary={["Recarregar", clear]}
          secondary={["Voltar ao painel", "/estacao11/admin"]}
        />
      ) : (
        <>
          <div className="admin-grid">
            {data.services.map((service) => (
              <Panel className="catalog-entry" key={service.id}>
                <ServiceCard service={service} />
                <ButtonLink
                  to={`/estacao11/admin/servicos/${service.id}`}
                  variant="secondary"
                >
                  Editar serviço
                </ButtonLink>
              </Panel>
            ))}
          </div>
          {!data.services.length && (
            <Feedback
              title="Nenhum serviço cadastrado"
              description="Cadastre um serviço com preço e duração para aparecer no agendamento."
              primary={["Cadastrar serviço", "/estacao11/admin/servicos/novo"]}
              secondary={[
                "Ver configuração inicial",
                "/estacao11/admin/configuracoes/inicio",
              ]}
            />
          )}
          {data.services.length > 0 && (
            <ButtonLink
              className="center-action"
              to="/estacao11/admin/servicos/novo"
            >
              Adicionar serviço
            </ButtonLink>
          )}
        </>
      )}
    </div>
  );
}

export function ServiceEditor() {
  const { id } = useParams();
  const { data, update } = useDemo();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const back =
    params.get("origem") === "configuracao"
      ? "/estacao11/admin/configuracoes/inicio"
      : "/estacao11/admin/servicos";
  const [error, setError] = useState("");
  const existing = data.services.find((service) => service.id === id);
  if (id && !existing)
    return (
      <div className="admin-stack">
        <PageHeading title="Serviço não encontrado" />
        <ButtonLink to="/estacao11/admin/servicos">Voltar</ButtonLink>
      </div>
    );
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const title = String(fields.get("title")).trim();
    const price = Number(fields.get("price"));
    const duration = Number(fields.get("duration"));
    if (
      !title ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(duration) ||
      duration < 5 ||
      duration > 480
    ) {
      setError("Confira o nome, o valor e a duração.");
      return;
    }
    const item = {
      id: existing?.id || crypto.randomUUID(),
      title,
      description: String(fields.get("description")).trim(),
      price,
      duration,
    };
    const saved =
      params.get("estado") !== "erro-salvar" &&
      update((current) => ({
        ...current,
        services: existing
          ? current.services.map((service) =>
              service.id === id ? item : service,
            )
          : [...current.services, item],
      }));
    if (!saved) {
      setError(
        "Não foi possível salvar o serviço. Seus dados continuam no formulário.",
      );
      return;
    }
    navigate(back);
  }
  return (
    <div className="admin-stack">
      <PageHeading
        title={
          existing
            ? "Editar serviço"
            : params.has("origem")
              ? "Criar primeiro serviço"
              : "Adicionar serviço"
        }
      />
      <Panel className="editor-panel">
        <form className="form-stack" onSubmit={save}>
          <Field
            label="Nome do serviço"
            name="title"
            defaultValue={existing?.title}
            required
          />
          <label className="field">
            Descrição
            <textarea
              name="description"
              rows={3}
              defaultValue={existing?.description}
            />
          </label>
          <Field
            label="Preço (R$)"
            type="number"
            name="price"
            min="0"
            step="0.01"
            defaultValue={existing?.price}
            required
          />
          <Field
            label="Duração (minutos)"
            type="number"
            name="duration"
            min="5"
            max="480"
            defaultValue={existing?.duration}
            required
          />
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
          <Button type="submit">Salvar serviço</Button>
          <ButtonLink to={back} variant="secondary">
            Cancelar
          </ButtonLink>
        </form>
      </Panel>
    </div>
  );
}
