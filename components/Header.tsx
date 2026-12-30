"use client";
import { useEffect, useState } from "react";

const links = [["home", "Home"], ["about", "About"], ["make-a-wish", "Make a Wish"],
  ["individuals", "Individuals"], ["contact", "Contact"]];

export default function Header({ name, logo }: { name: string; logo: string | null }) {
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
            {links.map(([id, label]) => <a key={id} href={`#${id}`} className="whitespace-nowrap py-2">{label}</a>)}
          </nav>
        </div>
      </header>
      <a href="#reviews" style={{ writingMode: "vertical-rl" }}
        className="fixed right-0 top-1/2 z-20 -translate-y-1/2 rotate-180 rounded-r-md border border-white/20 bg-black/55 px-2 py-4 text-sm font-semibold tracking-wide backdrop-blur">
        Reviews
      </a>
    </>
  );
}
