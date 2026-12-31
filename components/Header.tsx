"use client";
import { useTr } from "@/lib/i18n";
import { useEffect, useState } from "react";

const links = [["home", "Home"], ["about", "About"], ["make-a-wish", "Make a Wish"], ["contact", "Contact"]];

type Tab = { label: string; color: string };
type Props = { name: string; logo: string | null; reviews: Tab; policy: Tab };
const tab = "flex min-h-36 w-9 items-center justify-center rounded-l-md border border-white/20 pt-4 pb-4 text-sm font-semibold tracking-wide text-white [writing-mode:vertical-rl]";

export default function Header({ name, logo, reviews, policy }: Props) {
  const tr = useTr();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-10 transition-colors duration-300 ${scrolled ? "bg-ink/95" : "bg-transparent"}`}>
        <div className="mx-auto max-w-5xl px-6 py-3">
          <a href="#home" className="flex items-center gap-3 font-display text-2xl">
            {logo && <img src={logo} alt="" className="h-8" />}{name}
          </a>
          <nav className="flex gap-5 overflow-x-auto text-sm text-white/80">
            {links.map(([id, label]) => <a key={id} href={`#${id}`} className="whitespace-nowrap py-2">{tr(label)}</a>)}
          </nav>
        </div>
      </header>
      <div className="fixed right-0 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2 [text-shadow:0_1px_2px_#000]">
        <a href="#reviews" style={{ backgroundColor: `${reviews.color}cc` }} className={tab}>{reviews.label}</a>
        <a href="#policy" style={{ backgroundColor: `${policy.color}cc` }} className={tab}
          onClick={() => document.getElementById("policy")?.setAttribute("open", "")}>{policy.label}</a>
      </div>
    </>
  );
}
