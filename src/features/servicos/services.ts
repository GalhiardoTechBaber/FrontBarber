export type Service = {
  id: string;
  title: string;
  description: string;
  price: number;
  duration: number;
};

export type BookedServices = Pick<Service, "title" | "price" | "duration"> & {
  items?: Service[]; // Reservas anteriores guardam apenas o serviço individual.
};

export function summarizeServices(catalog: Service[], ids: string[]): BookedServices | undefined {
  const items = catalog.filter((item) => ids.includes(item.id));
  if (!items.length) return undefined;
  return {
    items,
    title: items.map((item) => item.title).join(" + "),
    price: items.reduce((sum, item) => sum + Math.round(item.price * 100), 0) / 100,
    duration: items.reduce((sum, item) => sum + item.duration, 0),
  };
}

export function toggleService(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((current) => current !== id) : [...ids, id];
}
