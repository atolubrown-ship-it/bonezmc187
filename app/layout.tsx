import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import { LangProvider } from "@/lib/i18n";
import { getSettings } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: s.meta_title || s.name, description: s.description };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { language } = await getSettings();
  return (
    <html lang={language} className={`${manrope.variable} ${instrument.variable}`}>
      <body className="font-sans antialiased"><LangProvider lang={language}>{children}</LangProvider></body>
    </html>
  );
}
