import MakeAWish from "@/components/MakeAWish";
import Hero from "@/components/HeroVideo";
import { tr } from "@/lib/german";
import About from "@/components/About";
import Reviews from "@/components/Reviews";
import Sponsors from "@/components/Sponsors";
import Header from "@/components/Header";
import ContactForm from "@/components/ContactForm";
import { getSettings } from "@/lib/site";
import { supabase } from "@/lib/supabase";

export const revalidate = 60;

const section = "border-t border-line py-[var(--section-pad)]";
const h2 = "mb-6 font-display text-5xl";
const links = [["home", "Home"], ["about", "About"], ["make-a-wish", "Make a Wish"], ["reviews", "Reviews"], ["contact", "Contact"]];

export default async function Home() {
  const s = await getSettings();
  const res = await supabase?.from("reviews").select("id, name, body, rating").eq("published", true).order("id", { ascending: false });
  const reviews = res?.data ?? [];
  const stats = [["Goal", s.active], ["Registered members", s.registered],
    ["Wishes received", s.received], ["Ongoing wishes", s.fulfilled]] as const;
  const t = (x: string) => tr(s.language, x);
  const nav = links.map(([id, label]) => <a key={id} href={`#${id}`} className="whitespace-nowrap py-2">{t(label)}</a>);

  return (
    <>
      <Header name={s.name} logo={s.logo_url} reviews={{ label: s.reviews_label, color: s.reviews_color }}
        policy={{ label: s.policy_label, color: s.policy_color }} />
      <h1 className="sr-only">{s.name}</h1>
      <Hero src={s.hero_video_url} frame={s} />
      <Sponsors logos={s.sponsor_logos} />
      <main className="mx-auto max-w-5xl px-6" style={{ "--section-pad": `${Number(s.text.section_padding) || 0}px` } as React.CSSProperties}>
        {!s.stats_are_sample && <section aria-label="Statistics" className={section}>
          <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line bg-card p-5">
                <dd className="font-display text-4xl">{value.toLocaleString(s.language)}</dd>
                <dt className="text-sm text-muted">{t(label)}</dt>
              </div>
            ))}
          </dl>
        </section>}
        <section id="about" className={section}>
          <h2 className={h2}>{t("About")}</h2><About text={s.about} limit={Number(s.text.about_word_limit) || 28} />
        </section>
        <section id="make-a-wish" className={section}>
          <h2 className={h2}>{t("Make a wish")}</h2><MakeAWish text={s.text} />
        </section>
        <section id="reviews" className={section}>
          <h2 className={h2}>{t("Reviews")}</h2>
          <Reviews label={s.text.reviews_more} empty={s.text.reviews_empty}
            reviews={reviews.map((r) => ({ ...r, body: (s.language === "de" && s.german.reviews?.[r.id]) || r.body }))} />
        </section>
        <section id="contact" className={section}>
          <h2 className={h2}>{t("Contact")}</h2>
          <p className="mb-6 text-muted">
            {s.contact_email ? <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a> : t("Send us a message.")}
            {s.social_url && <> <a href={s.social_url} className="ml-4 underline">{t("Follow us")}</a></>}
          </p>
          <ContactForm />
        </section>
      </main>
      <footer className="border-t border-line px-6 py-10 text-sm text-muted">
        <div className="mx-auto max-w-5xl space-y-4">
          <p className="font-display text-2xl text-paper">{s.name}</p>
          <nav className="flex flex-wrap gap-4">{nav}</nav>
          <details id="policy" className="scroll-mt-32"><summary>{t("Privacy Policy")}</summary><About text={s.privacy || "We store your email, username, registration progress and messages you send. A cookie remembers whether you have watched our video. Contact us to have them deleted."} limit={Number(s.text.legal_word_limit) || 40} /></details>
          <details><summary>{t("Terms and Conditions")}</summary><About text={s.terms || "Registering does not guarantee that any wish will be fulfilled."} limit={Number(s.text.legal_word_limit) || 40} /></details>
          <p>© {new Date().getFullYear()} {s.name}</p>
        </div>
      </footer>
    </>
  );
}
