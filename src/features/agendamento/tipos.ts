export type Ficha = {
  id: string;
  profissional_id?: string;
  cliente: string;
  profissional: string;
  status: string;
  pago: boolean;
  total_centavos: string;
  inicio: string;
  fim: string;
  servicos: { id: string; nome: string }[];
};
