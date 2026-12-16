import { type Service } from "../servicos/services";

type ServicoPublico = {
  id: string;
  nome: string;
  descricao?: string;
  preco_centavos: number;
  duracao_minutos: number;
};
export type Catalogo = {
  nome: string;
  endereco?: string;
  fuso: string;
  servicos: ServicoPublico[];
  profissionais: { id: string; nome: string; especialidade?: string; servicos: string[] }[];
};
export type Loja = Catalogo & {
  slug?: string;
  googleClientId?: string | null;
  telefone?: string;
  cor_primaria: string;
};

export function paraCartao(s: ServicoPublico): Service {
  return {
    id: s.id,
    title: s.nome,
    description: s.descricao || "",
    price: Number(s.preco_centavos) / 100,
    duration: s.duracao_minutos,
  };
}
