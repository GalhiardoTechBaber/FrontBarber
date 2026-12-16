export type Termos = {
  id: string;
  nome: string;
  atendimentos: number;
  faturamento_centavos: number;
  comissao_centavos: number;
  a_pagar_centavos: number;
  percentual: number;
  fixo_centavos: number;
};
export type Relatorio = {
  profissionais: Termos[];
  totais: {
    faturamento_centavos: number;
    comissao_centavos: number;
    a_pagar_centavos: number;
    saldo_centavos: number;
  };
};
