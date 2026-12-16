import { Outlet } from "react-router-dom";
import { useLoja } from "../../app/useLoja";
import { AreaEquipe } from "../../layouts/AreaEquipe";
import { Acesso } from "./Acesso";
import { temSessao } from "./sessao";

export function Protegida({ equipe = false }: { equipe?: boolean }) {
  const ctx = useLoja();
  if (!temSessao(equipe ? "equipe" : "cliente"))
    return <Acesso modo="entrar" papel={equipe ? "equipe" : "cliente"} />;
  return equipe ? <AreaEquipe {...ctx} /> : <Outlet context={ctx} />;
}
