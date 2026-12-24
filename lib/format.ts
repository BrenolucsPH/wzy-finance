/** 2026-12-24 vira 24/12/2026; qualquer outro texto volta como chegou. */
export const formatDate = (value?: string) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value.split("-").reverse().join("/")
    : value || "";
/** 2026-12 vira dezembro de 2026. */
export const formatMonth = (value: string) =>
  /^\d{4}-\d{2}$/.test(value)
    ? new Date(value + "-02T12:00:00").toLocaleString("pt-BR", {
        month: "long",
        year: "numeric",
      })
    : value;
/** Texto comparável em buscas: sem acentos e em minúsculas. */
export const searchable = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR");
