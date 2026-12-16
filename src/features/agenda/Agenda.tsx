import { ReservaPublica } from "../agendamento/ReservaPublica";
import { filtrarAtendimentos } from "./filtrarAtendimentos";
import { useState } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import { raiz } from "../../app/loja";
import { useLoja } from "../../app/useLoja";
import { ButtonLink } from "../../components/ButtonLink";
import { Espera } from "../../components/Espera";
import { Feedback } from "../../components/Feedback";
import { Button, PageHeading } from "../../components/FrontUI";
import { dataLoja } from "../../lib/datas";
import { useAgenda } from "./useAgenda";

import { Atendimento } from "./Atendimento";
import { DateFilter } from "./DateFilter";
import { TabelaDia } from "./TabelaDia";
import { situacoes } from "./situacoes";

export function Agenda({
  modo,
  cliente = false,
}: {
  modo: "lista" | "dia" | "detalhe" | "novo" | "remarcar" | "cancelar";
  cliente?: boolean;
}) {
  const { catalogo, gestor } = useLoja();
  const papel = cliente ? "cliente" : "equipe";
  const { id } = useParams(),
    [query, setQuery] = useSearchParams(),
    [dia, setDia] = useState(dataLoja(catalogo.fuso)),
    [busca, setBusca] = useState(""),
    [status, setStatus] = useState(""),
    [mes, setMes] = useState("");
  const equipe = papel === "equipe";
  const tela =
    raiz +
    (equipe
      ? gestor
        ? "/admin/agendamentos"
        : "/profissional/agendamentos"
      : "/meus-agendamentos");
  const detalhe = !!id;
  const historico = !equipe && !detalhe && query.get("aba") === "historico";
  const { data, erro, rota, atualizar } = useAgenda({
    id,
    dia: modo === "dia" ? dia : undefined,
    status,
    papel,
  });
  if (modo === "remarcar" && !data) return <Espera erro={erro} />;
  if (modo === "novo" || modo === "remarcar")
    return (
      <>
        <PageHeading title={id ? "Reagendar atendimento" : "Novo agendamento"} />
        <ReservaPublica
          catalogo={catalogo}
          contexto={equipe ? "gestao" : "cliente"}
          reservaId={id}
          reservaOriginal={data && !Array.isArray(data) ? data : undefined}
        />
      </>
    );
  const titulo = detalhe
    ? "Detalhes do atendimento"
    : modo === "dia"
      ? "Agenda do dia"
      : equipe
        ? "Agendamentos"
        : "Meus agendamentos";
  const lista = data ? (Array.isArray(data) ? data : [data]) : [];

  const resultados = filtrarAtendimentos(lista, {
    equipe,
    detalhe,
    historico,
    mes,
    status,
    busca,
    fuso: catalogo.fuso,
  });
  return (
    <>
      <PageHeading title={titulo}>
        {!detalhe && (!equipe || gestor) && (
          <ButtonLink to={equipe ? raiz + "/admin/agenda/novo?data=" + dia : raiz + "/agendar"}>
            Novo agendamento
          </ButtonLink>
        )}
      </PageHeading>
      {!equipe && !detalhe && (
        <div className="text-tabs" aria-label="Filtrar agendamentos">
          <button
            type="button"
            className={!historico ? "active" : ""}
            aria-pressed={!historico}
            onClick={() => {
              setStatus("");
              setQuery({});
            }}
          >
            Próximos
          </button>
          <button
            type="button"
            className={historico ? "active" : ""}
            aria-pressed={historico}
            onClick={() => {
              setStatus("");
              setQuery({ aba: "historico" });
            }}
          >
            Histórico
          </button>
        </div>
      )}
      {!detalhe && (
        <div className="filter-row">
          {modo === "dia" && (
            <>
              <DateFilter date={dia} onChange={setDia} />
              <Button variant="secondary" onClick={() => setDia(dataLoja(catalogo.fuso))}>
                Hoje
              </Button>
              <label className="field">
                Dia
                <input
                  type="date"
                  value={dia}
                  onChange={(e) => e.target.value && setDia(e.target.value)}
                />
              </label>
            </>
          )}
          {historico && (
            <label className="field">
              Período
              <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
            </label>
          )}
          <label className="field">
            Buscar
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <label className="field">
            Situação
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todas</option>
              {Object.entries(situacoes).map(([s, label]) => (
                <option value={s} key={s}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {!data ? (
        <Espera erro={erro} />
      ) : modo === "dia" && resultados.length ? (
        <TabelaDia resultados={resultados} tela={tela} fuso={catalogo.fuso} />
      ) : (
        <div className="appointment-list">
          {!resultados.length && (
            <Feedback
              title="Nenhum atendimento encontrado"
              description="Consulte outra data ou limpe os filtros."
              primary={[
                "Limpar filtros",
                () => {
                  setBusca("");
                  setStatus("");
                  setMes("");
                  setDia(dataLoja(catalogo.fuso));
                  atualizar();
                },
              ]}
            />
          )}
          {resultados.map((f) => (
            <Atendimento
              key={f.id}
              ficha={f}
              tela={tela}
              rota={rota}
              papel={papel}
              detalhe={detalhe}
              cancelar={modo === "cancelar"}
              atualizar={atualizar}
            />
          ))}
        </div>
      )}
    </>
  );
}
