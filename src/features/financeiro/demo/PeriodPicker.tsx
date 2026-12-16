import { useSearchParams } from "react-router-dom";
import { Button } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { periods, type Period } from "./comissoes";

export function PeriodPicker({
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
export function usePeriod() {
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
