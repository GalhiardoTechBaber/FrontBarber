import { useState, type FormEvent } from "react";
import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import { useDemo } from "../../app/demo";
import { Feedback, useScreenState } from "../../components/Feedback";
import { ButtonLink } from "../../components/ButtonLink";
import {
  Button,
  Field,
  PageHeading,
  Panel,
  ProfessionalCard,
} from "../../components/FrontUI";
import type { Professional } from "./professionals";

export function AdminProfessionals() {
  const { data } = useDemo();
  const { state, clear } = useScreenState();
  return (
    <div className="admin-stack">
      <PageHeading title="Profissionais" />
      {state === "erro" ? (
        <Feedback
          error
          title="Não foi possível carregar a equipe"
          description="Tente novamente. A falha ao carregar não alterou os cadastros da equipe."
          primary={["Recarregar", clear]}
          secondary={["Voltar ao painel", "/estacao11/admin"]}
        />
      ) : (
        <>
          <div className="admin-grid">
            {data.professionals.map((pro) => (
              <Panel className="catalog-entry" key={pro.id}>
                <ProfessionalCard {...pro} />
                <small className={pro.active ? "positive" : "muted"}>
                  {pro.active
                    ? `Ativo · ${data.settings.open} às ${data.settings.close}`
                    : "Inativo"}
                </small>
                <ButtonLink
                  to={`/estacao11/admin/profissionais/${pro.id}`}
                  variant="secondary"
                >
                  Editar profissional
                </ButtonLink>
              </Panel>
            ))}
          </div>
          {!data.professionals.length && (
            <Feedback
              title="Nenhum profissional cadastrado"
              description="Cadastre quem atende e vincule os serviços que cada profissional realiza."
              primary={[
                "Cadastrar profissional",
                "/estacao11/admin/profissionais/novo",
              ]}
              secondary={[
                "Ver configuração inicial",
                "/estacao11/admin/configuracoes/inicio",
              ]}
            />
          )}
          {data.professionals.length > 0 && (
            <ButtonLink
              className="center-action"
              to="/estacao11/admin/profissionais/novo"
            >
              Adicionar profissional
            </ButtonLink>
          )}
        </>
      )}
    </div>
  );
}

export function ProfessionalEditor() {
  const { id } = useParams();
  const { data, update } = useDemo();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const back =
    params.get("origem") === "configuracao"
      ? "/estacao11/admin/configuracoes/inicio"
      : "/estacao11/admin/profissionais";
  const [error, setError] = useState("");
  const existing = data.professionals.find((pro) => pro.id === id);
  if (id && !existing)
    return (
      <div className="admin-stack">
        <PageHeading title="Profissional não encontrado" />
        <ButtonLink to="/estacao11/admin/profissionais">Voltar</ButtonLink>
      </div>
    );
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name")).trim();
    const email = String(fields.get("email")).trim().toLowerCase();
    if (
      !name ||
      data.professionals.some((pro) => pro.id !== id && pro.email === email)
    ) {
      setError("Informe um nome e um e-mail exclusivo.");
      return;
    }
    const item: Professional = {
      id: existing?.id || crypto.randomUUID(),
      name,
      email,
      specialty: String(fields.get("specialty")).trim(),
      active: fields.has("active"),
      serviceIds: fields.getAll("services").map(String),
      photo: existing?.photo,
      rate: existing?.rate ?? 40,
      fixed: existing?.fixed ?? 0,
    };
    const saved =
      params.get("estado") !== "erro-salvar" &&
      update((current) => ({
        ...current,
        professionals: existing
          ? current.professionals.map((pro) => (pro.id === id ? item : pro))
          : [...current.professionals, item],
      }));
    if (!saved) {
      setError(
        "Não foi possível salvar o profissional. Seus dados continuam no formulário.",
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
            ? "Editar profissional"
            : params.has("origem")
              ? "Cadastrar primeiro profissional"
              : "Adicionar profissional"
        }
      />
      <Panel className="editor-panel">
        <form className="form-stack" onSubmit={save}>
          <Field
            label="Nome completo"
            name="name"
            defaultValue={existing?.name}
            required
          />
          <Field
            label="E-mail"
            name="email"
            type="email"
            defaultValue={existing?.email}
            required
          />
          <Field
            label="Especialidade"
            name="specialty"
            defaultValue={existing?.specialty}
            required
          />
          <label className="check-line">
            <input
              type="checkbox"
              name="active"
              defaultChecked={existing?.active ?? true}
            />{" "}
            Profissional ativo
          </label>
          <fieldset className="days-field">
            <legend>Serviços realizados</legend>
            {data.services.map((service) => (
              <label key={service.id} className="check-line">
                <input
                  type="checkbox"
                  name="services"
                  value={service.id}
                  defaultChecked={
                    existing?.serviceIds?.includes(service.id) ?? true
                  }
                />
                {service.title}
              </label>
            ))}
            {!data.services.length && (
              <p className="muted">
                Cadastre um serviço para associá-lo ao profissional.
              </p>
            )}
          </fieldset>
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
          <Button type="submit">Salvar profissional</Button>
          <ButtonLink to={back} variant="secondary">
            Cancelar
          </ButtonLink>
        </form>
      </Panel>
    </div>
  );
}
