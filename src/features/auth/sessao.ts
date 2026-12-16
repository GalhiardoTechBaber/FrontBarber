export type Papel = "cliente" | "equipe";
const sessoes = { cliente: false, equipe: false };
const versoes = { cliente: 0, equipe: 0 };
export const temSessao = (papel: Papel) => sessoes[papel];
export function definirSessao(papel: Papel, ativa: boolean) {
  sessoes[papel] = ativa;
  versoes[papel]++;
  window.dispatchEvent(new Event("sessao-loja"));
}

export const versaoSessao = (papel: Papel) => versoes[papel];
export function restaurarPerfis(atuais: Record<Papel, boolean>) {
  Object.assign(sessoes, atuais);
}
