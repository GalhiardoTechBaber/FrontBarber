import { Button, Panel, Field, ProfessionalCard } from "../../components/FrontUI";
import { dataLoja, hora } from "../../lib/datas";

import { ServiceCard } from "../servicos/ServiceCard";
import { toggleService } from "../servicos/services";
import { BookingCalendar } from "./BookingCalendar";
import { BookingSummary } from "./BookingSummary";
import { useReserva, type OpcoesReserva } from "./useReserva";

const etapas = ["Serviços", "Profissional", "Data e horário", "Revisão"];

export function ReservaPublica(props: OpcoesReserva) {
  const { catalogo } = props;
  const {
    etapa,
    ids,
    setIds,
    profissionais,
    pro,
    setProfissional,
    dia,
    escolherDia,
    inicio,
    setInicio,
    horarios,
    nome,
    setNome,
    telefone,
    setTelefone,
    enviando,
    erro,
    servicos,
    total,
    profissionalNome,
    precisaContato,
    confirmar,
    pronto,
    irParaEtapa,
  } = useReserva(props);
  return (
    <form onSubmit={confirmar}>
      <ol className="stepper" aria-label="Etapas do agendamento">
        {etapas.map((titulo, index) => (
          <li
            key={titulo}
            className={index === etapa ? "current" : index < etapa ? "complete" : ""}
            aria-current={index === etapa ? "step" : undefined}
          >
            <div>
              <span>{index + 1}</span>
              {titulo}
            </div>
          </li>
        ))}
      </ol>
      <div className="mobile-progress">
        <p>
          ETAPA {etapa + 1} DE {etapas.length} · {etapas[etapa]}
        </p>
      </div>
      <div className="booking-layout">
        <div className="flow-main">
          {etapa === 0 && (
            <>
              <h2>Escolha seus serviços</h2>
              <fieldset className="service-grid service-options">
                <legend className="visually-hidden">Selecione um ou mais serviços</legend>
                {servicos.map((s) => (
                  <label className="choice-card" key={s.id}>
                    <input
                      type="checkbox"
                      aria-label={s.title}
                      checked={ids.includes(s.id)}
                      onChange={() => setIds(toggleService(ids, s.id))}
                    />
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
                    <input
                      type="radio"
                      name="profissional"
                      aria-label={p.nome}
                      checked={pro === p.id}
                      onChange={() => setProfissional(p.id)}
                    />
                    <ProfessionalCard name={p.nome} specialty={p.especialidade || "Barbeiro"} />
                  </label>
                ))}
              </fieldset>
              {!profissionais.length && (
                <p>Nenhum profissional atende essa combinação. Volte e ajuste os serviços.</p>
              )}
            </>
          )}
          {etapa === 2 && (
            <div className="date-grid">
              <BookingCalendar date={dia} min={dataLoja(catalogo.fuso)} onDate={escolherDia} />
              <Panel className="slot-panel">
                <h2>Horários disponíveis</h2>
                <div className="slot-grid" aria-label="Horários disponíveis">
                  {horarios?.map((h) => (
                    <Button
                      type="button"
                      key={h}
                      variant={h === inicio ? "primary" : "secondary"}
                      aria-pressed={h === inicio}
                      onClick={() => setInicio(h)}
                    >
                      {hora(h, catalogo.fuso)}
                    </Button>
                  ))}
                </div>
                {dia &&
                  !erro &&
                  (!horarios ? (
                    <p role="status">Buscando horários…</p>
                  ) : (
                    !horarios.length && <p>Sem horários para estes serviços nesta data.</p>
                  ))}
              </Panel>
            </div>
          )}
          {etapa === 3 && (
            <>
              <div className="connected-mobile-summary">
                <BookingSummary
                  service={total}
                  professional={profissionalNome}
                  date={dia}
                  time={inicio ? hora(inicio, catalogo.fuso) : undefined}
                />
              </div>
              <Panel className="setup-panel">
                <h2>{precisaContato ? "Dados de contato" : "Revise seu agendamento"}</h2>
                {precisaContato && (
                  <fieldset className="form-stack" disabled={enviando}>
                    <Field
                      label="Nome"
                      required
                      autoComplete="name"
                      maxLength={120}
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                    />
                    <Field
                      label="Telefone"
                      required
                      type="tel"
                      autoComplete="tel"
                      maxLength={24}
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                    />
                  </fieldset>
                )}
                <p className="muted">Pagamento na barbearia após o atendimento.</p>
              </Panel>
            </>
          )}
          {erro && (
            <p className="error-text" role="alert">
              {erro}
            </p>
          )}
        </div>
        <aside className="booking-aside">
          <BookingSummary
            service={total}
            professional={profissionalNome}
            date={etapa >= 2 && dia ? dia : undefined}
            time={inicio ? hora(inicio, catalogo.fuso) : undefined}
          >
            <div className="booking-actions">
              {/* O clique em Continuar não pode transformar o mesmo botão em submit. */}
              {etapa === 3 ? (
                <Button key="confirmar" type="submit" disabled={enviando || !inicio}>
                  {enviando ? "Confirmando…" : "Confirmar agendamento"}
                </Button>
              ) : (
                <Button
                  key="continuar"
                  type="button"
                  disabled={!pronto}
                  onClick={() => irParaEtapa(etapa + 1)}
                >
                  Continuar
                </Button>
              )}
              {etapa > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={enviando}
                  onClick={() => irParaEtapa(etapa - 1)}
                >
                  Voltar
                </Button>
              )}
            </div>
          </BookingSummary>
        </aside>
      </div>
    </form>
  );
}
