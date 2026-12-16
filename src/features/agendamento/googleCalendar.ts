export function googleCalendarEvent({
  title,
  shop,
  address,
  start,
  end,
  timeZone,
}: {
  title: string;
  shop: string;
  address: string;
  start: Date;
  end: Date;
  timeZone: string;
}) {
  const timestamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${title} · ${shop}`,
    location: address,
    dates: `${timestamp(start)}/${timestamp(end)}`,
    stz: timeZone,
    etz: timeZone,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
