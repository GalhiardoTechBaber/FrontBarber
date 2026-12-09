import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  consultar,
  preco,
  raiz,
  useConsulta,
  type Ficha,
  type Papel,
} from "./loja";
import { Espera, Formulario } from "./Formulario";
import { ReservaPublica, type Catalogo } from "../agenda/AgendaConectada";
import { Badge, Button, PageHeading, Panel } from "../../components/FrontUI";
import { ButtonLink } from "../../components/ButtonLink";
import { Feedback } from "../../components/Feedback";
import { googleCalendarEvent } from "../agendamento/googleCalendar";
import { DateFilter } from "../agenda/DateFilter";

const situacoes: Record<string, string> = {
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};
export const dataLoja = (fuso: string) =>
  new Date().toLocaleDateString("sv-SE", { timeZone: fuso });
export function Agenda({
  papel,
  modo,
  catalogo,
  gestor = false,
}: {
  papel: Papel;
  modo: "lista" | "dia" | "detalhe" | "novo" | "remarcar" | "cancelar";
  catalogo: Catalogo;
  gestor?: boolean;
}) {
  const { id } = useParams(),
    [query, setQuery] = useSearchParams(),
    nav = useNavigate(),
    [v, atualizar] = useState(0),
    [dia, setDia] = useState(dataLoja(catalogo.fuso)),
    [busca, setBusca] = useState(""),
    [status, setStatus] = useState(""),
    [mes, setMes] = useState("");
  const equipe = papel === "equipe";
  const rota = equipe ? "/gestao/agendamentos" : "/clientes/me/agendamentos";
  const tela =
    raiz +
    (equipe
      ? gestor
        ? "/admin/agendamentos"
        : "/profissional/agendamentos"
      : "/meus-agendamentos");
  const detalhe = !!id,
    params = new URLSearchParams();
  const historico = !equipe && !detalhe && query.get("aba") === "historico";
  if (modo === "dia") {
    params.set("de", dia);
    params.set("ate", dia);
  }
  if (equipe && status) params.set("status", status);
  const { data, erro } = useConsulta<Ficha | Ficha[]>(
    rota + (detalhe ? "/" + id : "?" + params),
    papel,
    v,
  );
  useEffect(() => {
    if (modo !== "dia") return;
    const refresh = () => {
      if (!document.hidden) atualizar((n) => n + 1);
    };
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [modo]);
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
  const resultados = lista.filter(
    (f) => {
      const futuro = f.status === "confirmado" && Date.parse(f.fim) > Date.now();
      const mesLocal = f.inicio && new Date(f.inicio).toLocaleDateString("sv-SE", { timeZone: catalogo.fuso }).slice(0, 7);
      return (equipe || detalhe || (historico ? !futuro : futuro)) &&
      (!historico || !mes || mes === mesLocal) &&
      (!status || status === f.status) &&
      [f.cliente, f.profissional, ...f.servicos.map((s) => s.nome)]
        .join(" ")
        .toLowerCase()
        .includes(busca.toLowerCase());
    },
  );
  const profissionaisDia = modo === "dia"
    ? new Map(resultados.map((f) => [f.profissional_id || f.profissional, f.profissional]))
    : new Map<string, string>();
  return (
    <>
      <PageHeading title={titulo}>
        {!detalhe && (!equipe || gestor) && (
          <ButtonLink to={equipe ? raiz + "/admin/agenda/novo?data=" + dia : raiz + "/agendar"}>Novo agendamento</ButtonLink>
        )}
      </PageHeading>
      {!equipe && !detalhe && (
        <div className="text-tabs" aria-label="Filtrar agendamentos">
          <button type="button" className={!historico ? "active" : ""} aria-pressed={!historico} onClick={() => {
            setStatus("");
            setQuery({});
          }}>Próximos</button>
          <button type="button" className={historico ? "active" : ""} aria-pressed={historico} onClick={() => {
            setStatus("");
            setQuery({ aba: "historico" });
          }}>Histórico</button>
        </div>
      )}
      {!detalhe && (
        <div className="filter-row">
          {modo === "dia" && (
            <>
            <DateFilter date={dia} onChange={setDia} />
            <Button variant="secondary" onClick={() => setDia(dataLoja(catalogo.fuso))}>Hoje</Button>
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
          {historico && <label className="field">
            Período
            <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
          </label>}
          <label className="field">
            Buscar
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <label className="field">
            Situação
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todas</option>
              {Object.entries(situacoes).map(([s, label]) => (
                <option value={s} key={s}>{label}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      {!data ? (
        <Espera erro={erro} />
      ) : modo === "dia" && resultados.length ? (
        <div className="agenda-scroll connected-day-agenda">
          <table className="daily-agenda">
            <caption className="visually-hidden">Atendimentos do dia por profissional</caption>
            <thead><tr><th scope="col">Horário</th>{Array.from(profissionaisDia, ([key, nome]) => (
              <th scope="col" key={key}>{nome}</th>
            ))}</tr></thead>
            <tbody>
              {[...new Set(resultados.map((f) => f.inicio))].sort().map((inicio) => (
                <tr key={inicio}>
                  <th scope="row">{new Date(inicio).toLocaleTimeString("pt-BR", { timeZone: catalogo.fuso, hour: "2-digit", minute: "2-digit" })}</th>
                  {Array.from(profissionaisDia.keys(), (pro) => (
                    <td key={pro}>
                      {resultados.filter((f) => f.inicio === inicio && (f.profissional_id || f.profissional) === pro).map((f) => (
                        <Link className="agenda-slot occupied" key={f.id} to={tela + "/" + f.id}>
                          <strong>{f.cliente}</strong>
                          <small>{f.servicos.map((s) => s.nome).join(" + ")} · {situacoes[f.status] || f.status}</small>
                        </Link>
                      ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="appointment-list">
          {!resultados.length && <Feedback title="Nenhum atendimento encontrado" description="Consulte outra data ou limpe os filtros." primary={["Limpar filtros", () => {
            setBusca("");
            setStatus("");
            setMes("");
            setDia(dataLoja(catalogo.fuso));
            atualizar((n) => n + 1);
          }]} />}
          {resultados.map((f) => (
            <Panel className="appointment-card" key={f.id}>
              <h2>
                {f.servicos.map((s) => s.nome).join(" + ")}
              </h2>
              <strong className="text-link">
                {new Date(f.inicio).toLocaleString("pt-BR", {
                  timeZone: catalogo.fuso,
                  dateStyle: "short",
                  timeStyle: "short",
                })}{" "}
                –{" "}
                {new Date(f.fim).toLocaleTimeString("pt-BR", {
                  timeZone: catalogo.fuso,
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </strong>
              <p className="muted">
                {equipe && f.cliente + " · "}{f.profissional} · {preco(f.total_centavos)}
                {f.pago ? " · Pago" : ""}
              </p>
              <Badge status={situacoes[f.status] || f.status} />
              {!detalhe ? (
                <ButtonLink variant="secondary" to={tela + "/" + f.id}>Ver atendimento</ButtonLink>
              ) : (
                <>
                  {!equipe && f.status === "confirmado" && Date.parse(f.inicio) > Date.now() && (
                    <a className="button button--secondary" target="_blank" rel="noreferrer" href={googleCalendarEvent({
                      title: f.servicos.map((s) => s.nome).join(" + "),
                      shop: catalogo.nome,
                      address: catalogo.endereco || "",
                      start: new Date(f.inicio),
                      end: new Date(f.fim),
                      timeZone: catalogo.fuso,
                    })}>Adicionar ao Google Agenda</a>
                  )}
                  {f.status === "confirmado" &&
                    (equipe || Date.parse(f.inicio) > Date.now()) && (
                      <>
                        <Link to={tela + "/" + f.id + "/remarcar"}>
                          Reagendar
                        </Link>
                        {modo !== "cancelar" ? (
                          <Link to={tela + "/" + f.id + "/cancelar"}>
                            Cancelar atendimento
                          </Link>
                        ) : (
                          <Formulario
                            botao="Confirmar cancelamento"
                            variant="danger"
                            enviar={async () => {
                              await consultar(
                                rota + "/" + f.id + "/cancelar",
                                papel,
                                "POST",
                                {},
                              );
                              nav(tela);
                            }}
                          />
                        )}
                        {equipe && (
                          <Formulario
                            botao="Concluir atendimento"
                            enviar={async () => {
                              await consultar(
                                rota + "/" + f.id + "/concluir",
                                papel,
                                "POST",
                                {},
                              );
                              atualizar((n) => n + 1);
                            }}
                          />
                        )}
                      </>
                    )}
                  {gestor && f.status === "concluido" && (
                    <Formulario
                      botao={
                        f.pago ? "Desmarcar pagamento" : "Registrar pagamento"
                      }
                      enviar={async () => {
                        await consultar(
                          rota + "/" + f.id + "/pagamento",
                          papel,
                          "PUT",
                          { pago: !f.pago },
                        );
                        atualizar((n) => n + 1);
                      }}
                    />
                  )}
                  <Link to={tela}>Voltar aos agendamentos</Link>
                </>
              )}
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
