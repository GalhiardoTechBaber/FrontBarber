import { type Ficha } from "../agendamento/tipos";

type Filtros = {
  equipe: boolean;
  detalhe: boolean;
  historico: boolean;
  mes: string;
  status: string;
  busca: string;
  fuso: string;
};
export function filtrarAtendimentos(
  lista: Ficha[],
  { equipe, detalhe, historico, mes, status, busca, fuso }: Filtros,
) {
  return lista.filter((f) => {
    const futuro = f.status === "confirmado" && Date.parse(f.fim) > Date.now();
    const mesLocal =
      f.inicio && new Date(f.inicio).toLocaleDateString("sv-SE", { timeZone: fuso }).slice(0, 7);
    return (
      (equipe || detalhe || (historico ? !futuro : futuro)) &&
      (!historico || !mes || mes === mesLocal) &&
      (!status || status === f.status) &&
      [f.cliente, f.profissional, ...f.servicos.map((s) => s.nome)]
        .join(" ")
        .toLowerCase()
        .includes(busca.toLowerCase())
    );
  });
}
