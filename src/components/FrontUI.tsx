import { useState, type ComponentProps, type ReactNode } from "react";
export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "danger";
}) {
  return (
    <button className={`button button--${variant} ${className}`} {...props} />
  );
}
export function Panel({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`panel ${className}`} {...props} />;
}
export function PageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function Field({
  label,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="field">
      {label}
      <input {...props} />
    </label>
  );
}
export function PasswordField({
  label = "Senha",
  ...props
}: ComponentProps<"input"> & { label?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="field">
      {label}
      <span className="password-field">
        <input
          placeholder="••••••••"
          minLength={8}
          required
          {...props}
          type={visible ? "text" : "password"}
        />
        <button
          type="button"
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          <img src="/assets/eye.svg" alt="" />
        </button>
      </span>
    </label>
  );
}
export function ProfessionalCard({
  name,
  specialty,
  photo,
}: {
  name: string;
  specialty: string;
  photo?: string;
}) {
  return (
    <div className="person-card">
      {photo ? (
        <img src={`/assets/${photo}`} alt="" />
      ) : (
        <span className="person-initial" aria-hidden="true">
          {name.slice(0, 1)}
        </span>
      )}
      <div>
        <h3>{name}</h3>
        <p>{specialty}</p>
        {photo && <small>★ 4,9 · 128 avaliações</small>}
      </div>
    </div>
  );
}
export function Badge({ status }: { status: string }) {
  return (
    <span
      className={`status-badge ${status === "Cancelado" ? "status-canceled" : ""}`}
    >
      {status}
    </span>
  );
}
