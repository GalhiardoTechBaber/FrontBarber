import { Panel } from "./FrontUI";

export function Espera({ erro }: { erro?: string }) {
  return erro ? (
    <Panel className="setup-panel" role="alert">
      <strong>Não foi possível carregar</strong>
      <p className="error-text">{erro}</p>
    </Panel>
  ) : (
    <div className="skeleton-list" role="status">
      <p>Carregando…</p>
      <Panel className="skeleton-card">
        <span />
        <span />
      </Panel>
    </div>
  );
}
