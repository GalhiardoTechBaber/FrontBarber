import { useState, type FormEvent } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ButtonLink } from "../../../components/ButtonLink";
import { Button, Panel, PageHeading, Field } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";

export function CommissionRateEditor() {
  const { data, update } = useDemo();
  const { id } = useParams();
  const nav = useNavigate();
  const pro = data.professionals.find((item) => item.id === id);
  const [error, setError] = useState("");
  const [rate, setRate] = useState(String(pro?.rate ?? 0));
  if (!pro) return <Navigate replace to="/estacao11/admin/comissoes/taxas" />;
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fixed = Number(new FormData(event.currentTarget).get("fixed"));
    const saved = update((current) => ({
      ...current,
      professionals: current.professionals.map((person) =>
        person.id === id ? { ...person, rate: Number(rate), fixed } : person,
      ),
    }));
    if (!saved) {
      setError("Não foi possível salvar a taxa. Confira os dados e tente novamente.");
      return;
    }
    nav("/estacao11/admin/comissoes/taxas?salvo=1");
  }
  return (
    <div className="admin-stack">
      <PageHeading
        title="Editar taxa de comissão"
        description="Escolha uma porcentagem de 0% a 100%."
      />
      <Panel className="editor-panel">
        <form className="form-stack" onSubmit={save}>
          <p>
            Profissional · <strong>{pro.name}</strong>
          </p>
          <Field
            label="Taxa de comissão (%)"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            required
          />
          <div className="date-shortcuts">
            {[30, 35, 40, 45, 50].map((value) => (
              <Button
                key={value}
                type="button"
                variant="secondary"
                onClick={() => setRate(String(value))}
              >
                {value}%
              </Button>
            ))}
          </div>
          <Field
            label="Valor fixo (R$)"
            type="number"
            min="0"
            step="0.01"
            name="fixed"
            defaultValue={pro.fixed}
            required
          />
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          <Button type="submit">Salvar taxa</Button>
          <ButtonLink to="/estacao11/admin/comissoes/taxas" variant="secondary">
            Cancelar
          </ButtonLink>
        </form>
      </Panel>
    </div>
  );
}
