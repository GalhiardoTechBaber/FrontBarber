import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { dataLoja } from "./Agenda";
import { Campo, Espera, Formulario, valor } from "./Formulario";
import { consultar, preco, raiz, useConsulta, type Relatorio } from "./loja";
import { PageHeading, Panel } from "../../components/FrontUI";
export function Financeiro({
  gestor,
  taxas = false,
  fuso,
}: {
  gestor: boolean;
  taxas?: boolean;
  fuso: string;
}) {
  const { id } = useParams(),
    nav = useNavigate(),
    [mes, setMes] = useState(dataLoja(fuso).slice(0, 7));
  const { data, erro } = useConsulta<Relatorio>(
    "/financeiro/comissoes?mes=" + mes,
    "equipe",
  );
  const linha = data?.profissionais.find((p) => p.id === id),
    voltar = raiz + "/admin/comissoes";
  if (id)
    return !data ? (
      <Espera erro={erro} />
    ) : !linha ? (
      <p>Profissional não encontrado.</p>
    ) : (
      <>
        <PageHeading title={`Comissão de ${linha.nome}`} />
        <Formulario
          enviar={async (f) => {
            await consultar(
              "/gestao/profissionais/" + id + "/comissao",
              "equipe",
              "PUT",
              {
                percentual: Number(valor(f, "taxa")),
                fixo_centavos: Math.round(Number(valor(f, "fixo")) * 100),
              },
            );
            nav(voltar);
          }}
        >
          <Campo
            nome="taxa"
            titulo="Percentual (%)"
            tipo="number"
            min={0}
            step="0.01"
            valor={linha.percentual}
          />
          <Campo
            nome="fixo"
            titulo="Fixo mensal (R$)"
            tipo="number"
            min={0}
            step="0.01"
            valor={linha.fixo_centavos / 100}
          />
        </Formulario>
      </>
    );
  return (
    <>
      <PageHeading title={taxas
          ? "Taxas de comissão"
          : gestor
            ? "Financeiro e comissões"
            : "Meus resultados"} />
      {!taxas && (
        <label className="field">
          Mês
          <input
            type="month"
            value={mes}
            onChange={(e) => e.target.value && setMes(e.target.value)}
          />
        </label>
      )}
      {gestor && !taxas && <Link to={voltar + "/taxas"}>Configurar taxas</Link>}
      {!data ? (
        <Espera erro={erro} />
      ) : (
        <>
          {!taxas && (
            <div className="metric-grid">
              {[
                ["Faturamento recebido", preco(data.totais.faturamento_centavos)],
                ["Comissões", preco(data.totais.comissao_centavos)],
                ["A pagar", preco(data.totais.a_pagar_centavos)],
                ...(gestor ? [["Saldo após equipe", preco(data.totais.saldo_centavos)]] : []),
              ].map(([label, value]) => (
                <Panel className="metric" key={label}><span>{label}</span><strong>{value}</strong></Panel>
              ))}
            </div>
          )}
          {data.profissionais.map((p) => (
            <Panel className="setup-panel" key={p.id}>
              <h2>{p.nome}</h2>
              <p>
                {p.percentual}% · Fixo de {preco(p.fixo_centavos)}
              </p>
              {!taxas && (
                <p>
                  {p.atendimentos} atendimentos pagos · Comissão de{" "}
                  {preco(p.comissao_centavos)} · Total de{" "}
                  {preco(p.a_pagar_centavos)}
                </p>
              )}
              {gestor && (
                <Link to={voltar + "/taxas/" + p.id}>Editar taxa</Link>
              )}
            </Panel>
          ))}
        </>
      )}
    </>
  );
}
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
export function Dashboard({ fuso }: { fuso: string }) {
  const [dia, setDia] = useState(dataLoja(fuso)),
    { data, erro } = useConsulta<Painel>(
      "/gestao/dashboard?dia=" + dia,
      "equipe",
    );
  return (
    <>
      <PageHeading title="Dashboard" description="Acompanhe os atendimentos, a receita e a ocupação da equipe." />
      <label className="field">
        Dia
        <input
          type="date"
          value={dia}
          onChange={(e) => e.target.value && setDia(e.target.value)}
        />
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
                <p className="muted">{p.minutos_reservados} de {p.minutos_disponiveis} min reservados</p>
              </div>
            ))}
            {!data.ocupacao.length && <p className="muted">Nenhum profissional com expediente neste dia.</p>}
          </Panel>
        </>
      )}
    </>
  );
}
