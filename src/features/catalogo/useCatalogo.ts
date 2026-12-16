import { useEffect, useState } from "react";
import { useConsulta } from "../../lib/useConsulta";
import { type Loja } from "./catalogo";

export function useCatalogo() {
  const [versao, setVersao] = useState(0);
  const { data, erro } = useConsulta<Loja>("/catalogo", undefined, versao);
  const [anterior, setAnterior] = useState<Loja>();

  useEffect(() => {
    const atualizar = () => setVersao((v) => v + 1);
    window.addEventListener("catalogo-alterado", atualizar);
    return () => window.removeEventListener("catalogo-alterado", atualizar);
  }, []);

  // Mantém a página montada enquanto o catálogo público da mesma loja é atualizado.
  useEffect(() => {
    if (data || erro) setAnterior(data);
  }, [data, erro]);
  return { data: erro ? undefined : data ?? anterior, erro };
}
