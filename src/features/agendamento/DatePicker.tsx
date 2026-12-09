import {
  dayAfter,
  formatDate,
  hoursFor,
  isAvailable,
  today,
  useDemo,
} from "../../app/demo";
import { Feedback } from "../../components/Feedback";
import { Button, Panel } from "../../components/FrontUI";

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
  const nextDay = Array.from({ length: 31 }, (_, i) =>
    dayAfter(date, i + 1),
  ).find(available);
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
        <BookingCalendar date={date} min={today()} onDate={onDate}
          isClosed={(day) => !hoursFor(data, day, duration).length} />
        <Panel className="slot-panel">
          <h2>Horários disponíveis</h2>
          <strong>{formatDate(date)}</strong>
          <div className="slot-grid">
            {slots.map((slot) => (
              <Button
                key={slot}
                variant={time === slot ? "primary" : "secondary"}
                aria-pressed={time === slot}
                disabled={
                  !isAvailable(
                    data,
                    professionalId,
                    date,
                    slot,
                    duration,
                    ignoreId,
                  )
                }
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
              primary={[
                "Ver outra data",
                () => onDate(nextDay || dayAfter(date, 1)),
              ]}
              secondary={
                ignoreId
                  ? [
                      "Voltar aos detalhes",
                      "/estacao11/meus-agendamentos/" + ignoreId,
                    ]
                  : ["Trocar profissional", "/estacao11/agendar/profissional"]
              }
            />
          )}
        </Panel>
      </div>
    </>
  );
}

export function BookingCalendar({ date, min, onDate, isClosed }: {
  date: string;
  min: string;
  onDate: (value: string) => void;
  isClosed?: (day: string) => boolean;
}) {
  const month = date.slice(0, 7);
  const [year, monthNumber] = month.split("-").map(Number);
  const offset = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const title = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(month + "-01T12:00:00Z"));
  return (
    <Panel className="calendar">
      <h2>{title}</h2>
      <div className="calendar-grid">
        {["D", "S", "T", "Q", "Q", "S", "S"].map((label, index) => (
          <small key={index}>{label}</small>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`offset-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = `${month}-${String(i + 1).padStart(2, "0")}`;
          return (
            <button
              type="button"
              key={day}
              disabled={day < min || isClosed?.(day)}
              className={date === day ? "selected" : ""}
              aria-label={formatDate(day)}
              aria-pressed={date === day}
              onClick={() => onDate(day)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <label className="field">
        Outra data
        <input
          type="date"
          value={date}
          min={min}
          onChange={(event) => {
            if (event.target.value) onDate(event.target.value);
          }}
        />
      </label>
    </Panel>
  );
}
