"use client";
import { createContext, useContext } from "react";
import { tr } from "@/lib/german";

const Lang = createContext("en");
export const LangProvider = ({ lang, children }: { lang: string; children: React.ReactNode }) => <Lang.Provider value={lang}>{children}</Lang.Provider>;
export function useTr() {
  const lang = useContext(Lang);
  return (s: string) => tr(lang, s);
}
