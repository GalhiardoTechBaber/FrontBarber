export const dateKey = (date: Date) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(date);
export function dayAfter(key: string, days: number) {
  const date = new Date(key + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
export function validDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export const today = () => dateKey(new Date());
export function formatDate(key: string, short = false) {
  const value = new Intl.DateTimeFormat("pt-BR", {
    weekday: short ? "short" : "long",
    day: "numeric",
    month: short ? "short" : "long",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(key + "T12:00:00Z"));
  return value.charAt(0).toUpperCase() + value.slice(1);
}
export const minutes = (time: string) =>
  Number(time.split(":")[0]) * 60 + Number(time.split(":")[1]);
export function formatTime(total: number) {
  return (
    String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0")
  );
}
export const dataLoja = (fuso: string) =>
  new Date().toLocaleDateString("sv-SE", { timeZone: fuso });
export const hora = (iso: string, fuso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", {
    timeZone: fuso,
    hour: "2-digit",
    minute: "2-digit",
  });
