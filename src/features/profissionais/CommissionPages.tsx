import { useState, type FormEvent } from "react";
import {
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { today, useDemo, type DemoData } from "../../app/demo";
import { ButtonLink } from "../../components/ButtonLink";
import { Button, Field, PageHeading, Panel } from "../../components/FrontUI";
import { professionals } from "./professionals";
import { formatPrice } from "../servicos/services";

const periods = {
  outubro: ["Outubro", "2026-10"],
  setembro: ["Setembro", "2026-09"],
  atual: ["Mês atual", today().slice(0, 7)],
} as const;
type Period = keyof typeof periods;
const sample: Record<string, [number, number, number, number]> = {
  rafael: [122, 6845.75, 112, 6285.25],
  lucas: [109, 5934.8, 102, 5543.6],
  bruno: [96, 5172.25, 89, 4862.6],
};
const round = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;
export function commissionRows(data: DemoData, period: Period) {
  const month = periods[period][1];
  return data.professionals.map((pro) => {
    const demo = sample[pro.id];
    const [count, base] =
      period === "atual" || !demo
        ? [0, 0]
        : period === "outubro"
          ? demo.slice(0, 2)
          : demo.slice(2, 4);
    const paid = data.bookings.filter(
      (item) =>
        item.professionalId === pro.id &&
        item.status === "Concluído" &&
        item.paid &&
        item.date.startsWith(month),
    );
    const revenue = round(
      base + paid.reduce((sum, item) => sum + item.service.price, 0),
    );
    const terms =
      (period === "setembro" &&
        professionals.find((person) => person.id === pro.id)) ||
      pro;
    const commission = round((revenue * terms.rate) / 100);
    return {
      ...pro,
      rate: terms.rate,
      fixed: terms.fixed,
      count: count + paid.length,
      revenue,
      commission,
      total: round(commission + terms.fixed),
    };
  });
}
type Rows = ReturnType<typeof commissionRows>;
export function CommissionTotals({ rows }: { rows: Rows }) {
  const sum = (key: "revenue" | "commission" | "total") =>
    rows.reduce((value, row) => value + row[key], 0);
  const revenue = sum("revenue");
  const teamPay = sum("total");
  const remaining = round(revenue - teamPay);
  return (
    <>
      <div className="commission-totals commission-summary">
        {([
          ["Faturamento", revenue],
          ["Comissões", sum("commission")],
          ["A pagar à equipe", teamPay],
        ] as const).map(([label, value]) => (
          <div key={label}>
            <p>{label}</p>
            <strong>{formatPrice(value)}</strong>
          </div>
        ))}
        <div className="commission-balance">
          <p>Saldo após equipe</p>
          <strong className={remaining < 0 ? "error-text" : "text-link"}>
            {formatPrice(remaining)}
          </strong>
          <p>Antes das demais despesas</p>
        </div>
      </div>
      <p className="muted">
        {rows.reduce((n, row) => n + row.count, 0)} atendimentos concluídos e
        pagos
      </p>
    </>
  );
}
function PeriodPicker({
  value,
  onChange,
}: {
  value: Period;
  onChange: (period: Period) => void;
}) {
  return (
    <div className="period-picker">
      <p>Período de referência</p>
      <div className="date-shortcuts">
        {(Object.keys(periods) as Period[]).map((key) => (
          <Button
            key={key}
            variant={key === value ? "primary" : "secondary"}
            aria-pressed={key === value}
            onClick={() => onChange(key)}
          >
            {periods[key][0]}
          </Button>
        ))}
      </div>
    </div>
  );
}
function usePeriod() {
  const { setupShop } = useDemo();
  const [params, setParams] = useSearchParams();
  const period = params.get("periodo");
  return [
    period === "setembro" || period === "atual" || period === "outubro"
      ? period
      : setupShop
        ? "atual"
        : "outubro",
    (value: Period) => setParams({ periodo: value }),
  ] as const;
}
export function AdminCommission() {
  const { data } = useDemo();
  const [period, setPeriod] = usePeriod();
  const rows = commissionRows(data, period);
  return (
    <div className="admin-stack">
      <PageHeading
        title="Comissões da equipe"
        description={
          period === "atual"
            ? "Reservas concluídas e pagas na demonstração"
            : periods[period][0] + " de 2026 · Dados de exemplo"
        }
      >
        <ButtonLink to="/estacao11/admin" variant="secondary">
          Voltar ao painel
        </ButtonLink>
      </PageHeading>
      <div>
        <ButtonLink to="/estacao11/admin/comissoes/taxas" variant="secondary">
          Configurar taxas
        </ButtonLink>
      </div>
      <PeriodPicker value={period} onChange={setPeriod} />
      <Panel className="setup-panel">
        <CommissionTotals rows={rows} />
      </Panel>
      <Panel>
        <h2>Por profissional</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Profissional",
                  "Atend.",
                  "Faturamento",
                  "Taxa",
                  "Comissão",
                  "Fixo",
                  "A pagar",
                ].map((label) => (
                  <th key={label} scope="col">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.name}</th>
                  <td>{row.count}</td>
                  <td>{formatPrice(row.revenue)}</td>
                  <td>{row.rate}%</td>
                  <td>{formatPrice(row.commission)}</td>
                  <td>{formatPrice(row.fixed)}</td>
                  <td className="text-link">{formatPrice(row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <div className="info-box">
        <strong>Como o valor é calculado</strong>
        <p>
          Comissão = faturamento dos serviços concluídos e pagos × taxa do
          profissional. O valor a pagar à equipe soma comissões e valores fixos.
          O saldo após equipe é o faturamento menos esse pagamento.
        </p>
      </div>
    </div>
  );
}
export function CommissionRates() {
  const [params] = useSearchParams();
  const { data } = useDemo();
  return (
    <div className="admin-stack">
      <PageHeading title="Configuração de comissões">
        <ButtonLink to="/estacao11/admin/comissoes" variant="secondary">
          Voltar às comissões
        </ButtonLink>
      </PageHeading>
      {params.has("salvo") && (
        <p className="info-box" role="status">
          <strong>Taxa salva.</strong> O demonstrativo e a visão do profissional
          foram atualizados.
        </p>
      )}
      <Panel>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Profissional</th>
                <th>Taxa</th>
                <th>Valor fixo</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {data.professionals.map((pro) => (
                <tr key={pro.id}>
                  <th scope="row">{pro.name}</th>
                  <td>{pro.rate}%</td>
                  <td>{formatPrice(pro.fixed)}</td>
                  <td>
                    <ButtonLink
                      to={`/estacao11/admin/comissoes/taxas/${pro.id}`}
                      variant="secondary"
                    >
                      Editar taxa
                    </ButtonLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <div className="info-box">
        <strong>Aplicação da taxa</strong>
        <p>
          Alterações recalculam o mês em aberto. Meses fechados mantêm a taxa
          original.
        </p>
      </div>
    </div>
  );
}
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
    if (!saved) { setError("Não foi possível salvar a taxa. Confira os dados e tente novamente."); return; }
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
          {error && <p className="error-text" role="alert">{error}</p>}
          <Button type="submit">Salvar taxa</Button>
          <ButtonLink to="/estacao11/admin/comissoes/taxas" variant="secondary">
            Cancelar
          </ButtonLink>
        </form>
      </Panel>
    </div>
  );
}
export function ProfessionalResults() {
  const { data } = useDemo();
  const [period, setPeriod] = usePeriod();
  const result = commissionRows(data, period).find(
    (row) => row.id === data.worker && row.active,
  );
  if (!result) return <Navigate replace to="/estacao11/profissional" />;
  return (
    <div className="page-container worker-container flow-page worker-results">
      <PageHeading title="Meus resultados" description={result.name} />
      <PeriodPicker value={period} onChange={setPeriod} />
      <div className="worker-metrics">
        <Panel className="metric">
          <p>Serviços realizados</p>
          <strong>{result.count}</strong>
          <p>Atendimentos concluídos no período.</p>
        </Panel>
        <Panel className="metric accent">
          <p>Comissão do mês</p>
          <strong>{formatPrice(result.commission)}</strong>
          <p>Comissão calculada para o período.</p>
        </Panel>
      </div>
      <Panel className="setup-panel">
        <h2>Detalhes da comissão</h2>
        <div className="commission-totals">
          <div>
            <p>Base de cálculo</p>
            <strong>{formatPrice(result.revenue)}</strong>
          </div>
          <div>
            <p>Taxa aplicada</p>
            <strong>{result.rate}%</strong>
          </div>
        </div>
        <p className="muted">
          A comissão é calculada sobre os serviços concluídos e pagos no
          período.
        </p>
      </Panel>
    </div>
  );
}
