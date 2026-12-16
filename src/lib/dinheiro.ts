export const formatPrice = (valor: number | string) =>
  Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
export const preco = (centavos: number | string) => formatPrice(Number(centavos) / 100);

export const centavos = (reais: string) => Math.round(Number(reais) * 100);
