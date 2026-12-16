import { useState } from "react";
import { useLoja } from "../../app/useLoja";
import { Espera } from "../../components/Espera";
import { Formulario, Campo, valor } from "../../components/Formulario";
import { Panel, PageHeading } from "../../components/FrontUI";
import { consultar } from "../../lib/consultar";

import { useConsulta } from "../../lib/useConsulta";

export function Bloqueios() {
  const { catalogo, gestor, profissional_id } = useLoja(),
    [versao, atualizar] = useState(0);
  const { data, erro } = useConsulta<
    {
      id: string;
      motivo: string;
      inicio: string;
      fim: string;
      profissional_id: string;
    }[]
  >("/gestao/bloqueios", "equipe", versao);
  return (
    <>
      <PageHeading title="Bloqueios de agenda" />
      <Formulario
        botao="Bloquear horário"
        enviar={async (f) => {
          await consultar("/gestao/bloqueios", "equipe", "POST", {
            profissionalId: gestor ? valor(f, "pro") : profissional_id,
            inicio: new Date(valor(f, "inicio")).toISOString(),
            fim: new Date(valor(f, "fim")).toISOString(),
            motivo: valor(f, "motivo"),
          });
          atualizar((n) => n + 1);
        }}
      >
        {gestor && (
          <label>
            Profissional
            <select name="pro" required>
              {catalogo.profissionais.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </label>
        )}
        <Campo nome="inicio" titulo="Início (hora do dispositivo)" tipo="datetime-local" />
        <Campo nome="fim" titulo="Fim (hora do dispositivo)" tipo="datetime-local" />
        <Campo nome="motivo" titulo="Motivo" />
      </Formulario>
      {!data ? (
        <Espera erro={erro} />
      ) : data.length ? (
        data.map((b) => (
          <Panel className="setup-panel" key={b.id}>
            <h2>{b.motivo}</h2>
            <p>{catalogo.profissionais.find((p) => p.id === b.profissional_id)?.nome}</p>
            <p>
              {new Date(b.inicio).toLocaleString("pt-BR")} –{" "}
              {new Date(b.fim).toLocaleString("pt-BR")}
            </p>
            <Formulario
              botao="Liberar horário"
              enviar={async () => {
                await consultar("/gestao/bloqueios/" + b.id, "equipe", "DELETE");
                atualizar((n) => n + 1);
              }}
            />
          </Panel>
        ))
      ) : (
        <p>Nenhum bloqueio ativo.</p>
      )}
    </>
  );
}
