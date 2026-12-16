import { Link, useNavigate } from "react-router-dom";
import { useLoja } from "../../app/useLoja";
import { ButtonLink } from "../../components/ButtonLink";
import { Formulario } from "../../components/Formulario";
import { Panel, Badge } from "../../components/FrontUI";
import { consultar } from "../../lib/consultar";
import { preco } from "../../lib/dinheiro";
import { googleCalendarEvent } from "../agendamento/googleCalendar";
import { type Ficha } from "../agendamento/tipos";
import { type Papel } from "../auth/sessao";

import { situacoes } from "./situacoes";

export function Atendimento({
  ficha,
  tela,
  rota,
  papel,
  detalhe,
  cancelar,
  atualizar,
}: {
  ficha: Ficha;
  tela: string;
  rota: string;
  papel: Papel;
  detalhe: boolean;
  cancelar: boolean;
  atualizar: () => void;
}) {
  const { catalogo, gestor } = useLoja();
  const equipe = papel === "equipe";
  const nav = useNavigate();
  return (
    <Panel className="appointment-card">
      <h2>{ficha.servicos.map((s) => s.nome).join(" + ")}</h2>
      <strong className="text-link">
        {new Date(ficha.inicio).toLocaleString("pt-BR", {
          timeZone: catalogo.fuso,
          dateStyle: "short",
          timeStyle: "short",
        })}{" "}
        –{" "}
        {new Date(ficha.fim).toLocaleTimeString("pt-BR", {
          timeZone: catalogo.fuso,
          hour: "2-digit",
          minute: "2-digit",
        })}
      </strong>
      <p className="muted">
        {equipe && ficha.cliente + " · "}
        {ficha.profissional} · {preco(ficha.total_centavos)}
        {ficha.pago ? " · Pago" : ""}
      </p>
      <Badge status={situacoes[ficha.status] || ficha.status} />
      {!detalhe ? (
        <ButtonLink variant="secondary" to={tela + "/" + ficha.id}>
          Ver atendimento
        </ButtonLink>
      ) : (
        <>
          {!equipe && ficha.status === "confirmado" && Date.parse(ficha.inicio) > Date.now() && (
            <a
              className="button button--secondary"
              target="_blank"
              rel="noreferrer"
              href={googleCalendarEvent({
                title: ficha.servicos.map((s) => s.nome).join(" + "),
                shop: catalogo.nome,
                address: catalogo.endereco || "",
                start: new Date(ficha.inicio),
                end: new Date(ficha.fim),
                timeZone: catalogo.fuso,
              })}
            >
              Adicionar ao Google Agenda
            </a>
          )}
          {ficha.status === "confirmado" && (equipe || Date.parse(ficha.inicio) > Date.now()) && (
            <>
              <Link to={tela + "/" + ficha.id + "/remarcar"}>Reagendar</Link>
              {!cancelar ? (
                <Link to={tela + "/" + ficha.id + "/cancelar"}>Cancelar atendimento</Link>
              ) : (
                <Formulario
                  botao="Confirmar cancelamento"
                  variant="danger"
                  enviar={async () => {
                    await consultar(rota + "/" + ficha.id + "/cancelar", papel, "POST", {});
                    nav(tela);
                  }}
                />
              )}
              {equipe && (
                <Formulario
                  botao="Concluir atendimento"
                  enviar={async () => {
                    await consultar(rota + "/" + ficha.id + "/concluir", papel, "POST", {});
                    atualizar();
                  }}
                />
              )}
            </>
          )}
          {gestor && ficha.status === "concluido" && (
            <Formulario
              botao={ficha.pago ? "Desmarcar pagamento" : "Registrar pagamento"}
              enviar={async () => {
                await consultar(rota + "/" + ficha.id + "/pagamento", papel, "PUT", {
                  pago: !ficha.pago,
                });
                atualizar();
              }}
            />
          )}
          <Link to={tela}>Voltar aos agendamentos</Link>
        </>
      )}
    </Panel>
  );
}
