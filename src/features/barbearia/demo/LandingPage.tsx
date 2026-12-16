import { useDemo, useClientBookings } from "../../../demo/DemoProvider";
import { today } from "../../../lib/datas";
import { InicioBarbearia } from "../InicioBarbearia";

export function LandingPage() {
  const { data } = useDemo();
  const next = useClientBookings()
    .filter((item) => item.status === "Confirmado" && item.date >= today())
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  return <InicioBarbearia data={data} next={next} />;
}
