import { useLoja } from "../../app/useLoja";
import { Espera } from "../../components/Espera";

import { useConsulta } from "../../lib/useConsulta";
import { type Ficha } from "../agendamento/tipos";
import { temSessao } from "../auth/sessao";
import { InicioBarbearia } from "../barbearia/InicioBarbearia";
import { type Loja, paraCartao } from "./catalogo";

export function Inicio() {
  const { catalogo } = useLoja();
  return temSessao("cliente") ? (
    <InicioCliente catalogo={catalogo} />
  ) : (
    <Vitrine catalogo={catalogo} />
  );
}
function InicioCliente({ catalogo }: { catalogo: Loja }) {
  const perfil = useConsulta<{ nome: string }>("/clientes/me", "cliente"),
    historico = useConsulta<Ficha[]>("/clientes/me/agendamentos", "cliente");
  if (!perfil.data || !historico.data) return <Espera erro={perfil.erro || historico.erro} />;
  const proxima = historico.data
    .filter((x) => x.status === "confirmado" && Date.parse(x.fim) > Date.now())
    .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))[0];
  return <Vitrine catalogo={catalogo} nome={perfil.data.nome} proxima={proxima} />;
}
function Vitrine({
  catalogo: c,
  nome,
  proxima: p,
}: {
  catalogo: Loja;
  nome?: string;
  proxima?: Ficha;
}) {
  const next = p
    ? {
        id: p.id,
        date: new Date(p.inicio).toLocaleDateString("sv-SE", {
          timeZone: c.fuso,
        }),
        time: new Date(p.inicio).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: c.fuso,
        }),
        professionalName: p.profissional,
        status: "Confirmado" as const,
        service: {
          title: p.servicos.map((s) => s.nome).join(" + "),
          duration: (Date.parse(p.fim) - Date.parse(p.inicio)) / 60000,
          price: Number(p.total_centavos) / 100,
        },
      }
    : undefined;
  return (
    <InicioBarbearia
      next={next}
      data={{
        settings: { name: c.nome, address: c.endereco || "" },
        profile: nome ? { name: nome } : null,
        services: c.servicos.map(paraCartao),
      }}
    />
  );
}
