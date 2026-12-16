import { seed, emptyShop } from "./dados";
import { additionalServices } from "./servicos";
import { type DemoData } from "./tipos";

export const storageKey = "estacao11-demo-v1";
export const scenarioKey = "estacao11-cenario";
export const shopStorage = (key: string) => (key === scenarioKey ? sessionStorage : localStorage);
export const setupKey = "estacao11-primeira-configuracao";
export function readShop(key: string) {
  try {
    const saved = shopStorage(key).getItem(key);
    if (saved) {
      const data = JSON.parse(saved) as DemoData;
      if (key === storageKey) {
        const missing = additionalServices.filter(
          (item) =>
            !data.services.some(
              (s) => s.id === item.id || s.title.trim().toLowerCase() === item.title.toLowerCase(),
            ),
        );
        data.services = [...data.services, ...missing];
      }
      return data;
    }
  } catch {
    /* Use the local demonstration if storage is unavailable. */
  }
  return key === setupKey ? emptyShop : seed;
}
