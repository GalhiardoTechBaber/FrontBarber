import { Link } from "react-router-dom";
import { raiz } from "../../app/loja";
import { type Loja } from "../catalogo/catalogo";
import { BrandLogo } from "./BrandLogo";

export function LogoLoja({ loja }: { loja?: Loja }) {
  return loja && /esta[cç][aã]o[\s-]*11/i.test(loja.slug || loja.nome) ? (
    <BrandLogo to={raiz} />
  ) : (
    <Link to={raiz}>
      <strong>{loja?.nome || "Barbearia"}</strong>
    </Link>
  );
}
