import { Link } from "react-router-dom";
import { type Ficha } from "../agendamento/tipos";
import { situacoes } from "./situacoes";

export function TabelaDia({
  resultados,
  tela,
  fuso,
}: {
  resultados: Ficha[];
  tela: string;
  fuso: string;
}) {
  const profissionaisDia = new Map(
    resultados.map((f) => [f.profissional_id || f.profissional, f.profissional]),
  );
  return (
    <div className="agenda-scroll connected-day-agenda">
      <table className="daily-agenda">
        <caption className="visually-hidden">Atendimentos do dia por profissional</caption>
        <thead>
          <tr>
            <th scope="col">Horário</th>
            {Array.from(profissionaisDia, ([key, nome]) => (
              <th scope="col" key={key}>
                {nome}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...new Set(resultados.map((f) => f.inicio))].sort().map((inicio) => (
            <tr key={inicio}>
              <th scope="row">
                {new Date(inicio).toLocaleTimeString("pt-BR", {
                  timeZone: fuso,
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </th>
              {Array.from(profissionaisDia.keys(), (pro) => (
                <td key={pro}>
                  {resultados
                    .filter(
                      (f) => f.inicio === inicio && (f.profissional_id || f.profissional) === pro,
                    )
                    .map((f) => (
                      <Link className="agenda-slot occupied" key={f.id} to={tela + "/" + f.id}>
                        <strong>{f.cliente}</strong>
                        <small>
                          {f.servicos.map((s) => s.nome).join(" + ")} ·{" "}
                          {situacoes[f.status] || f.status}
                        </small>
                      </Link>
                    ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
