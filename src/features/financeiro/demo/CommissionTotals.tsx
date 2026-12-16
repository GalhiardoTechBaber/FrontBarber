import { formatPrice } from "../../../lib/dinheiro";
import { round, commissionRows } from "./comissoes";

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
        {(
          [
            ["Faturamento", revenue],
            ["Comissões", sum("commission")],
            ["A pagar à equipe", teamPay],
          ] as const
        ).map(([label, value]) => (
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
        {rows.reduce((n, row) => n + row.count, 0)} atendimentos concluídos e pagos
      </p>
    </>
  );
}
