import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { raiz } from "../../app/loja";
import { useLoja } from "../../app/useLoja";
import { Espera } from "../../components/Espera";
import { Formulario, Campo, valor } from "../../components/Formulario";
import { Panel, PageHeading } from "../../components/FrontUI";
import { consultar } from "../../lib/consultar";
import { dataLoja } from "../../lib/datas";
import { preco, centavos } from "../../lib/dinheiro";
import { useConsulta } from "../../lib/useConsulta";

import { type Relatorio } from "./tipos";

export function Financeiro({ taxas = false }: { taxas?: boolean }) {
  const { catalogo, gestor } = useLoja();
  const fuso = catalogo.fuso;
  const { id } = useParams(),
    nav = useNavigate(),
    [mes, setMes] = useState(dataLoja(fuso).slice(0, 7));
  const { data, erro } = useConsulta<Relatorio>("/financeiro/comissoes?mes=" + mes, "equipe");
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
            await consultar("/gestao/profissionais/" + id + "/comissao", "equipe", "PUT", {
              percentual: Number(valor(f, "taxa")),
              fixo_centavos: centavos(valor(f, "fixo")),
            });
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
      <PageHeading
        title={taxas ? "Taxas de comissão" : gestor ? "Financeiro e comissões" : "Meus resultados"}
      />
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
                <Panel className="metric" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </Panel>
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
                  {p.atendimentos} atendimentos pagos · Comissão de {preco(p.comissao_centavos)} ·
                  Total de {preco(p.a_pagar_centavos)}
                </p>
              )}
              {gestor && <Link to={voltar + "/taxas/" + p.id}>Editar taxa</Link>}
            </Panel>
          ))}
        </>
      )}
    </>
  );
}
