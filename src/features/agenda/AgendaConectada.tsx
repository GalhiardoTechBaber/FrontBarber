import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, ApiError } from "../../lib/api";
import "./agenda-conectada.css";
import { Button, Field, Panel, ProfessionalCard } from "../../components/FrontUI";
import { BookingSummary } from "../agendamento/BookingSummary";
import { BookingCalendar } from "../agendamento/DatePicker";
import { googleCalendarEvent } from "../agendamento/googleCalendar";
import { ServiceCard } from "../servicos/ServiceCard";
import { summarizeServices, toggleService } from "../servicos/services";
import { validDate } from "../../app/demo";

const etapas = ["Serviços", "Profissional", "Data e horário", "Revisão"];
import { base, consultar, raiz, token, type Ficha, type Papel } from "../conectado/loja";

type Servico = {
  id: string;
  nome: string;
  descricao?: string;
  preco_centavos: number;
  duracao_minutos: number;
};
export type Catalogo = {
  nome: string;
  endereco?: string;
  fuso: string;
  servicos: Servico[];
  profissionais: { id: string; nome: string; especialidade?: string; servicos: string[] }[];
};
type Reserva = {
  id: string;
  inicio: string;
  fim: string;
  total_centavos: string;
};
const dinheiro = (centavos: number | string) =>
  (Number(centavos) / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
const hora = (iso: string, fuso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", {
    timeZone: fuso,
    hour: "2-digit",
    minute: "2-digit",
  });
const hoje = (fuso: string) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: fuso,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
const mensagem = (e: unknown) =>
  e instanceof Error ? e.message : "Falha ao conectar à API.";

export function ReservaPublica({
  catalogo,
  contexto = "publico",
  reservaId,
  reservaOriginal,
}: {
  catalogo: Catalogo;
  contexto?: "publico" | "cliente" | "gestao";
  reservaId?: string;
  reservaOriginal?: Ficha;
}) {
  const nav = useNavigate();
  const [query] = useSearchParams();
  const [etapa, setEtapa] = useState(0);
  const papel: Papel | undefined =
    contexto === "gestao" ? "equipe" : token("cliente") ? "cliente" : undefined;
  const precisaContato = !reservaId && papel !== "cliente";
  const [ids, setIds] = useState(() =>
    reservaOriginal?.servicos.map((s) => s.id).filter((id) => catalogo.servicos.some((s) => s.id === id)) || [],
  );
  const [profissional, setProfissional] = useState(reservaOriginal?.profissional_id || "");
  const [dia, setDia] = useState(() => {
    const min = hoje(catalogo.fuso);
    const requested = query.get("data");
    return validDate(requested) && requested >= min ? requested : min;
  });
  const [inicio, setInicio] = useState("");
  const [horarios, setHorarios] = useState<string[]>();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);
  const [reserva, setReserva] = useState<Reserva>();
  const enviandoReserva = useRef(false);
  const servicos = catalogo.servicos.map((s) => ({
    id: s.id,
    title: s.nome,
    description: s.descricao || "",
    price: Number(s.preco_centavos) / 100,
    duration: s.duracao_minutos,
  }));
  const total = summarizeServices(servicos, ids);
  const profissionalFixo = contexto === "gestao" && location.pathname.includes("/profissional/") ? reservaOriginal?.profissional_id : undefined;
  const profissionais = catalogo.profissionais.filter((p) =>
    (!profissionalFixo || profissionalFixo === p.id) && ids.every((id) => p.servicos.includes(id)),
  );
  const pro =
    profissionais.find((p) => p.id === profissional)?.id ||
    (profissionais.length === 1 ? profissionais[0].id : "");
  const podeConsultar = etapa >= 2;
  useEffect(() => {
    const ac = new AbortController();
    setHorarios(undefined);
    setInicio("");
    if (podeConsultar && ids.length && pro && dia) {
      const params = new URLSearchParams({
        dia,
        profissionalId: pro,
        servicoIds: ids.join(","),
      });
      api<string[]>(base + "/horarios?" + params, { signal: ac.signal })
        .then((value) => {
          if (!ac.signal.aborted) setHorarios(value);
        })
        .catch((e) => {
          if (!ac.signal.aborted) setErro(mensagem(e));
        });
    }
    return () => ac.abort();
  }, [ids, pro, dia, versao, podeConsultar]);
  async function confirmar(e: FormEvent) {
    e.preventDefault();
    if (enviandoReserva.current || !horarios?.includes(inicio) || etapa !== 3) return;
    enviandoReserva.current = true;
    setEnviando(true);
    setErro("");
    try {
      const prefixo =
        papel === "equipe"
          ? "/gestao/agendamentos"
          : papel === "cliente"
            ? "/clientes/me/agendamentos"
            : "/agendamentos";
      const path = reservaId
        ? prefixo + "/" + reservaId + "/reagendar"
        : prefixo;
      const dados = await consultar<Reserva>(path, papel, "POST", {
        nome,
        telefone,
        inicio,
        profissionalId: pro,
        servicoIds: ids,
      });
      if (papel) {
        nav(
          raiz +
            (papel === "cliente"
              ? "/meus-agendamentos/"
              : location.pathname.includes("/profissional/")
                ? "/profissional/agendamentos/"
                : "/admin/agendamentos/") +
            dados.id,
        );
        return;
      }
      setReserva(dados);
    } catch (e) {
      setErro(mensagem(e));
      if (e instanceof ApiError && [409, 422].includes(e.status)) {
        setVersao((v) => v + 1);
        setEtapa(2);
      }
    } finally {
      enviandoReserva.current = false;
      setEnviando(false);
    }
  }
  const profissionalNome = profissionais.find((p) => p.id === pro)?.nome;
  if (reserva)
    return (
      <Panel className="result-panel" role="status">
        <h2>Agendamento confirmado</h2>
        <p>{total?.title} · {profissionalNome}</p>
        <p>
          {new Date(reserva.inicio).toLocaleDateString("pt-BR", { timeZone: catalogo.fuso })}
          {" · "}{hora(reserva.inicio, catalogo.fuso)} às {hora(reserva.fim, catalogo.fuso)}
          {" · "}{dinheiro(reserva.total_centavos)}
        </p>
        <a className="button button--secondary" target="_blank" rel="noreferrer" href={googleCalendarEvent({
          title: total?.title || "Atendimento",
          shop: catalogo.nome,
          address: catalogo.endereco || "",
          start: new Date(reserva.inicio),
          end: new Date(reserva.fim),
          timeZone: catalogo.fuso,
        })}>Adicionar ao Google Agenda</a>
        <Button onClick={() => {
          setReserva(undefined);
          setInicio("");
          setVersao((v) => v + 1);
          setEtapa(0);
        }}>Fazer outro agendamento</Button>
      </Panel>
    );

  const pronto = [ids.length > 0, Boolean(pro), !!horarios?.includes(inicio)][etapa];
  function voltar(destino: number) {
    setErro("");
    setEtapa(destino);
    window.scrollTo(0, 0);
  }

  return (
    <form onSubmit={confirmar}>
      <ol className="stepper" aria-label="Etapas do agendamento">
        {etapas.map((titulo, index) => (
          <li key={titulo} className={index === etapa ? "current" : index < etapa ? "complete" : ""} aria-current={index === etapa ? "step" : undefined}>
            <div><span>{index + 1}</span>{titulo}</div>
          </li>
        ))}
      </ol>
      <div className="mobile-progress"><p>ETAPA {etapa + 1} DE {etapas.length} · {etapas[etapa]}</p></div>
      <div className="booking-layout">
        <div className="flow-main">
          {etapa === 0 && (
            <>
              <h2>Escolha seus serviços</h2>
              <fieldset className="service-grid service-options">
                <legend className="visually-hidden">Selecione um ou mais serviços</legend>
                {servicos.map((s) => (
                  <label className="choice-card" key={s.id}>
                    <input type="checkbox" aria-label={s.title} checked={ids.includes(s.id)} onChange={() => setIds(toggleService(ids, s.id))} />
                    <ServiceCard service={s} />
                  </label>
                ))}
              </fieldset>
              {!servicos.length && <p>Nenhum serviço disponível.</p>}
            </>
          )}
          {etapa === 1 && (
            <>
              <h2>Escolha o profissional</h2>
              <fieldset className="choice-grid">
                <legend className="visually-hidden">Profissional</legend>
                {profissionais.map((p) => (
                  <label className="choice-card" key={p.id}>
                    <input type="radio" name="profissional" aria-label={p.nome} checked={pro === p.id} onChange={() => setProfissional(p.id)} />
                    <ProfessionalCard name={p.nome} specialty={p.especialidade || "Barbeiro"} />
                  </label>
                ))}
              </fieldset>
              {!profissionais.length && <p>Nenhum profissional atende essa combinação. Volte e ajuste os serviços.</p>}
            </>
          )}
          {etapa === 2 && (
            <div className="date-grid">
              <BookingCalendar date={dia} min={hoje(catalogo.fuso)} onDate={(date) => {
                setErro("");
                setDia(date);
                setInicio("");
              }} />
              <Panel className="slot-panel">
              <h2>Horários disponíveis</h2>
              <div className="slot-grid" aria-label="Horários disponíveis">
                {horarios?.map((h) => (
                  <Button type="button" key={h} variant={h === inicio ? "primary" : "secondary"} aria-pressed={h === inicio} onClick={() => setInicio(h)}>
                    {hora(h, catalogo.fuso)}
                  </Button>
                ))}
              </div>
              {dia && !erro && (
                !horarios ? <p role="status">Buscando horários…</p> :
                !horarios.length && <p>Sem horários para estes serviços nesta data.</p>
              )}
              </Panel>
            </div>
          )}
          {etapa === 3 && (
            <>
              <div className="connected-mobile-summary">
                <BookingSummary service={total} professional={profissionalNome} date={dia} time={inicio ? hora(inicio, catalogo.fuso) : undefined} />
              </div>
              <Panel className="setup-panel">
              <h2>{precisaContato ? "Dados de contato" : "Revise seu agendamento"}</h2>
              {precisaContato && (
                <fieldset className="form-stack" disabled={enviando}>
                  <Field label="Nome" required autoComplete="name" maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} />
                  <Field label="Telefone" required type="tel" autoComplete="tel" maxLength={24} value={telefone} onChange={(e) => setTelefone(e.target.value)} />
                </fieldset>
              )}
              <p className="muted">Pagamento na barbearia após o atendimento.</p>
              </Panel>
            </>
          )}
          {erro && <p className="error-text" role="alert">{erro}</p>}
        </div>
        <aside className="booking-aside">
          <BookingSummary service={total} professional={profissionalNome} date={etapa >= 2 && dia ? dia : undefined} time={inicio ? hora(inicio, catalogo.fuso) : undefined}>
            <div className="booking-actions">
              {etapa === 3 ? (
                <Button type="submit" disabled={enviando || !inicio}>{enviando ? "Confirmando…" : "Confirmar agendamento"}</Button>
              ) : (
                <Button type="button" disabled={!pronto} onClick={() => voltar(etapa + 1)}>Continuar</Button>
              )}
              {etapa > 0 && <Button type="button" variant="secondary" disabled={enviando} onClick={() => voltar(etapa - 1)}>Voltar</Button>}
            </div>
          </BookingSummary>
        </aside>
      </div>
    </form>
  );
}
