import { formatPrice } from "../../lib/dinheiro";
import { type Service } from "./services";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="service-card">
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <div className="service-meta">
        <span className="service-price">{formatPrice(service.price)}</span>
        <span>{service.duration} min</span>
      </div>
    </article>
  );
}
