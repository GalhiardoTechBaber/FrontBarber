import { useOutletContext } from "react-router-dom";
import { type Loja } from "../features/catalogo/catalogo";

export type Contexto = { catalogo: Loja; gestor?: boolean; profissional_id?: string };
export const useLoja = () => useOutletContext<Contexto>();
