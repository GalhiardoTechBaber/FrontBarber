import { type DemoData } from "../../../demo/tipos";
import { today } from "../../../lib/datas";
import { professionals } from "../../profissionais/demo/professionals";

export const periods = {
  outubro: ["Outubro", "2026-10"],
  setembro: ["Setembro", "2026-09"],
  atual: ["Mês atual", today().slice(0, 7)],
} as const;
export type Period = keyof typeof periods;
const sample: Record<string, [number, number, number, number]> = {
  rafael: [122, 6845.75, 112, 6285.25],
  lucas: [109, 5934.8, 102, 5543.6],
  bruno: [96, 5172.25, 89, 4862.6],
};
export const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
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
    const revenue = round(base + paid.reduce((sum, item) => sum + item.service.price, 0));
    const terms =
      (period === "setembro" && professionals.find((person) => person.id === pro.id)) || pro;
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
