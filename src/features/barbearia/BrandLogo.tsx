import { Link } from "react-router-dom";

export function BrandLogo({ to = "/estacao11" }: { to?: string }) {
  return (
    <Link to={to} className="brand-logo" aria-label="Estação 11 — início">
      <img
        src="/assets/logo-estacao11-transparente.png"
        alt="Barbearia Estação 11"
        width="2172"
        height="724"
      />
    </Link>
  );
}
