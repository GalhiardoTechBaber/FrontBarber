import { Panel } from "../../components/FrontUI";
import { formatDate } from "../../lib/datas";

export function BookingCalendar({
  date,
  min,
  onDate,
  isClosed,
}: {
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
