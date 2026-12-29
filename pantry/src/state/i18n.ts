import { useCallback } from "react";
import { translate, type Locale, type TKey, type TParams } from "@/lib/i18n";
import { euros } from "@/lib/pricing";
import { useApp } from "./app";

/** The chosen language, with the string and price formatters bound to it. */
export function useI18n() {
  const { data, update } = useApp();
  const { locale } = data;
  return {
    locale,
    setLocale: (next: Locale) => update((d) => ({ ...d, locale: next })),
    t: useCallback((key: TKey, params?: TParams) => translate(locale, key, params), [locale]),
    money: useCallback((cents: number) => euros(cents, locale), [locale]),
  };
}
