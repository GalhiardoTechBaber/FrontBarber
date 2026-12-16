import { useState } from "react";
import { type Horario } from "./tipos";

const dias = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
export function Grade({ horarios }: { horarios: Horario[] }) {
  const [itens, setItens] = useState(() =>
    horarios.map((h, i) => ({
      ...h,
      inicio: h.inicio.slice(0, 5),
      fim: h.fim.slice(0, 5),
      key: i,
    })),
  );
  function mudar(key: number, patch: Partial<Horario>) {
    setItens(itens.map((h) => (h.key === key ? { ...h, ...patch } : h)));
  }
  return (
    <fieldset>
      <legend>Intervalos de trabalho</legend>
      <input
        type="hidden"
        name="horarios"
        value={JSON.stringify(
          itens.map(({ dia_semana, inicio, fim }) => ({
            dia_semana,
            inicio,
            fim,
          })),
        )}
      />
      {itens.map((h) => (
        <div className="turno" key={h.key}>
          <label>
            Dia
            <select
              value={h.dia_semana}
              onChange={(e) => mudar(h.key, { dia_semana: Number(e.target.value) })}
            >
              {dias.map((d, i) => (
                <option key={d} value={i + 1}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label>
            Início
            <input
              type="time"
              required
              value={h.inicio}
              onChange={(e) => mudar(h.key, { inicio: e.target.value })}
            />
          </label>
          <label>
            Fim
            <input
              required
              type="time"
              value={h.fim}
              onChange={(e) => mudar(h.key, { fim: e.target.value })}
            />
          </label>
          <button type="button" onClick={() => setItens(itens.filter((x) => x.key !== h.key))}>
            Remover
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setItens([
            ...itens,
            {
              key: Math.max(-1, ...itens.map((h) => h.key)) + 1,
              dia_semana: 1,
              inicio: "08:00",
              fim: "18:00",
            },
          ])
        }
      >
        Adicionar intervalo
      </button>
    </fieldset>
  );
}
