export type QueryElement = string | string[] | undefined;
export const getFirst = (el: QueryElement) => (Array.isArray(el) ? el[0] : el);