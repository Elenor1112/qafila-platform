import { en, type Dict } from "./en";
import { ar } from "./ar";
import type { Locale } from "./config";

export const dictionaries: Record<Locale, Dict> = { en, ar };
export const getDict = (l: Locale): Dict => dictionaries[l];
export type { Dict };
