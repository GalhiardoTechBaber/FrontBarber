export const dominio =
  import.meta.env.DEV && ["localhost", "127.0.0.1"].includes(location.hostname)
    ? import.meta.env.VITE_BARBEARIA_DOMINIO || location.hostname
    : location.hostname;
export const base = "/lojas/" + encodeURIComponent(dominio);
export const raiz = "/estacao11";
