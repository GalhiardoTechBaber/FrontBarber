import { useState } from "react";
import { useLoja } from "../../app/useLoja";
import { Espera } from "../../components/Espera";
import { Panel, PageHeading } from "../../components/FrontUI";
import { dataLoja } from "../../lib/datas";
import { preco } from "../../lib/dinheiro";
import { useConsulta } from "../../lib/useConsulta";

type Painel = {
  atendimentos: number;
  novos_clientes: number;
  previsto_centavos: string;
  recebido_centavos: string;
  ocupacao: {
    id: string;
    nome: string;
    minutos_reservados: number;
    minutos_disponiveis: number;
  }[];
};
export function Dashboard() {
  const { fuso } = useLoja().catalogo;
  const [dia, setDia] = useState(dataLoja(fuso)),
    { data, erro } = useConsulta<Painel>("/gestao/dashboard?dia=" + dia, "equipe");
  return (
    <>
      <PageHeading
        title="Dashboard"
        description="Acompanhe os atendimentos, a receita e a ocupação da equipe."
      />
      <label className="field">
        Dia
        <input type="date" value={dia} onChange={(e) => e.target.value && setDia(e.target.value)} />
      </label>
      {!data ? (
        <Espera erro={erro} />
      ) : (
        <>
          <div className="metric-grid">
            {[
              ["Atendimentos", data.atendimentos],
              ["Novos clientes", data.novos_clientes],
              ["Receita prevista", preco(data.previsto_centavos)],
              ["Recebido", preco(data.recebido_centavos)],
            ].map(([label, value]) => (
              <Panel className="metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </Panel>
            ))}
          </div>
          <Panel className="setup-panel">
            <h2>Ocupação da agenda</h2>
            {data.ocupacao.map((p) => (
              <div className="setup-item" key={p.id}>
                <strong>{p.nome}</strong>
                <p className="muted">
                  {p.minutos_reservados} de {p.minutos_disponiveis} min reservados
                </p>
              </div>
            ))}
            {!data.ocupacao.length && (
              <p className="muted">Nenhum profissional com expediente neste dia.</p>
            )}
          </Panel>
        </>
      )}
    </>
  );
}
