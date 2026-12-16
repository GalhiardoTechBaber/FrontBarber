import { ReservaPublica } from "./ReservaPublica";
import { useLoja } from "../../app/useLoja";
import { PageHeading } from "../../components/FrontUI";
import { Acesso } from "../auth/Acesso";
import { temSessao } from "../auth/sessao";

export function Reserva() {
  const { catalogo } = useLoja();
  if (!temSessao("cliente")) return <Acesso modo="entrar" voltarParaAgenda />;
  return (
    <div className="page-container flow-page">
      <PageHeading title="Agendar horário" />
      <ReservaPublica catalogo={catalogo} />
    </div>
  );
}
