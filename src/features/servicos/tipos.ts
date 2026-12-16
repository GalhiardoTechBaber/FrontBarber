export type Servico = {
  id: string;
  nome: string;
  descricao: string;
  duracao_minutos: number;
  preco_centavos: number;
  ativo: boolean;
  foto_path?: string;
};
