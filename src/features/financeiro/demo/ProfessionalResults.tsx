import { Navigate } from "react-router-dom";
import { Panel, PageHeading } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { formatPrice } from "../../../lib/dinheiro";
import { PeriodPicker, usePeriod } from "./PeriodPicker";
import { commissionRows } from "./comissoes";

export function ProfessionalResults() {
  const { data } = useDemo();
  const [period, setPeriod] = usePeriod();
  const result = commissionRows(data, period).find((row) => row.id === data.worker && row.active);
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
          A comissão é calculada sobre os serviços concluídos e pagos no período.
        </p>
      </Panel>
    </div>
  );
}
