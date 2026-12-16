import { type DemoData } from "../../../demo/tipos";
import { today, minutes, formatTime } from "../../../lib/datas";

export function hoursFor(data: DemoData, date: string, duration = 30) {
  if (
    !data.hoursConfigured ||
    !data.settings.days.includes(String(new Date(date + "T12:00:00Z").getUTCDay()))
  )
    return [];
  const slots: string[] = [];
  for (
    let start = minutes(data.settings.open);
    start + duration <= minutes(data.settings.close);
    start += 30
  ) {
    const { breakStart, breakEnd } = data.settings;
    if (
      breakStart &&
      breakEnd &&
      start < minutes(breakEnd) &&
      start + duration > minutes(breakStart)
    )
      continue;
    slots.push(formatTime(start));
  }
  return slots;
}
export function isAvailable(
  data: DemoData,
  professionalId: string,
  date: string,
  time: string,
  duration: number,
  ignoreId?: string,
) {
  if (date < today() || !hoursFor(data, date, duration).includes(time)) return false;
  if (date === today()) {
    const now = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "America/Sao_Paulo",
    }).format(new Date());
    if (time <= now) return false;
  }
  const start = minutes(time);
  return !data.bookings.some(
    (item) =>
      item.id !== ignoreId &&
      item.status !== "Cancelado" &&
      item.professionalId === professionalId &&
      item.date === date &&
      start < minutes(item.time) + item.service.duration &&
      minutes(item.time) < start + duration,
  );
}
