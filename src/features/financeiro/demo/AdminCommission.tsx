import { ButtonLink } from "../../../components/ButtonLink";

import { Panel, PageHeading } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { formatPrice } from "../../../lib/dinheiro";

import { CommissionTotals } from "./CommissionTotals";
import { PeriodPicker, usePeriod } from "./PeriodPicker";
import { periods, commissionRows } from "./comissoes";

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
          Comissão = faturamento dos serviços concluídos e pagos × taxa do profissional. O valor a
          pagar à equipe soma comissões e valores fixos. O saldo após equipe é o faturamento menos
          esse pagamento.
        </p>
      </div>
    </div>
  );
}
