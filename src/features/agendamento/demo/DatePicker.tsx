import { Feedback } from "../../../components/Feedback";
import { Button, Panel } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { dayAfter, today, formatDate } from "../../../lib/datas";
import { hoursFor, isAvailable } from "../../agenda/demo/disponibilidade";
import { BookingCalendar } from "../BookingCalendar";

export function DatePicker({
  date,
  time,
  professionalId,
  duration,
  ignoreId,
  onDate,
  onTime,
}: {
  date: string;
  time: string;
  professionalId: string;
  duration: number;
  ignoreId?: string;
  onDate: (value: string) => void;
  onTime: (value: string) => void;
}) {
  const { data } = useDemo();
  const first = dayAfter(today(), 1);
  const slots = hoursFor(data, date, duration);
  const available = (key: string) =>
    hoursFor(data, key, duration).some((slot) =>
      isAvailable(data, professionalId, key, slot, duration, ignoreId),
    );
  const nextDay = Array.from({ length: 31 }, (_, i) => dayAfter(date, i + 1)).find(available);
  return (
    <>
      <div className="date-shortcuts">
        {[0, 1, 2]
          .map((i) => dayAfter(first, i))
          .map((day) => (
            <Button
              key={day}
              variant={date === day ? "primary" : "secondary"}
              aria-pressed={date === day}
              onClick={() => onDate(day)}
            >
              {formatDate(day, true)}
            </Button>
          ))}
      </div>
      <div className="date-grid">
        <BookingCalendar
          date={date}
          min={today()}
          onDate={onDate}
          isClosed={(day) => !hoursFor(data, day, duration).length}
        />
        <Panel className="slot-panel">
          <h2>Horários disponíveis</h2>
          <strong>{formatDate(date)}</strong>
          <div className="slot-grid">
            {slots.map((slot) => (
              <Button
                key={slot}
                variant={time === slot ? "primary" : "secondary"}
                aria-pressed={time === slot}
                disabled={!isAvailable(data, professionalId, date, slot, duration, ignoreId)}
                onClick={() => onTime(slot)}
              >
                {slot}
              </Button>
            ))}
          </div>
          {slots.some((slot) =>
            isAvailable(data, professionalId, date, slot, duration, ignoreId),
          ) ? (
            <p className="muted">Horários em cinza estão indisponíveis.</p>
          ) : (
            <Feedback
              title="Não há vagas nesta data"
              description="Seu serviço e profissional continuam selecionados. Consulte outra data."
              primary={["Ver outra data", () => onDate(nextDay || dayAfter(date, 1))]}
              secondary={
                ignoreId
                  ? ["Voltar aos detalhes", "/estacao11/meus-agendamentos/" + ignoreId]
                  : ["Trocar profissional", "/estacao11/agendar/profissional"]
              }
            />
          )}
        </Panel>
      </div>
    </>
  );
}
