import MakeAWish from "@/components/MakeAWish";
import HeroVideo from "@/components/HeroVideo";
import ContactForm from "@/components/ContactForm";
import { getSettings } from "@/lib/site";
import { supabase } from "@/lib/supabase";

export const revalidate = 60;

const button = "inline-block rounded-md bg-paper px-5 py-3 text-sm font-semibold text-ink";
const section = "border-t border-line py-20";
const h2 = "mb-6 font-display text-5xl";
const links = [["home", "Home"], ["about", "About"], ["make-a-wish", "Make a Wish"],
  ["individuals", "Individuals"], ["reviews", "Reviews"], ["contact", "Contact"]];

export default async function Home() {
  const s = await getSettings();
  const res = await supabase?.from("reviews").select("id, name, body, rating").eq("published", true);
  const reviews = res?.data ?? [];
  const stats = [["Registered members", s.registered], ["Wishes received", s.received],
    ["Wishes fulfilled", s.fulfilled], ["Active members", s.active]] as const;
  const nav = links.map(([id, label]) => <a key={id} href={`#${id}`} className="whitespace-nowrap py-2">{label}</a>);

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-ink">
        <div className="mx-auto max-w-5xl px-6 py-3">
          <a href="#home" className="flex items-center gap-3 font-display text-2xl">
            {s.logo_url && <img src={s.logo_url} alt="" className="h-8" />}{s.name}
          </a>
          <nav className="flex gap-5 overflow-x-auto text-sm text-muted">{nav}</nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6">
        <section id="home" className="grid items-center gap-10 py-24 md:grid-cols-2">
          <div>
            <h1 className="font-display text-6xl leading-none sm:text-7xl">{s.hero_title}</h1>
            <p className="mb-10 mt-6 text-lg text-muted">{s.description}</p>
            <a href="#make-a-wish" className={button}>MAKE A WISH</a>
          </div>
          {s.hero_video_url ? <HeroVideo src={s.hero_video_url} poster={s.hero_image_url ?? undefined} />
            : s.hero_image_url
            ? <img src={s.hero_image_url} alt="" className="aspect-square w-full rounded-xl object-cover" />
            : <div aria-hidden className="mx-auto aspect-square w-3/4 rounded-full border border-line bg-charcoal" />}
        </section>
        <section aria-label="Statistics" className={section}>
          <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line bg-card p-5">
                <dd className="font-display text-4xl">{value.toLocaleString("en")}</dd>
                <dt className="text-sm text-muted">{label}</dt>
              </div>
            ))}
          </dl>
          {s.stats_are_sample && <p className="mt-4 text-sm text-muted">Placeholder figures, not real statistics.</p>}
        </section>
        <section id="about" className={section}>
          <h2 className={h2}>About</h2><p className="max-w-xl text-muted">{s.about}</p>
        </section>
        <section id="make-a-wish" className={section}>
          <h2 className={h2}>Make a wish</h2><MakeAWish />
        </section>
        <section id="individuals" className={section}>
          <h2 className={h2}>Individuals</h2>
          <p className="mb-8 max-w-xl text-muted">{s.individuals}</p>
          <a href="#make-a-wish" className={button}>MAKE A WISH</a>
        </section>
        <section id="reviews" className={section}>
          <h2 className={h2}>Reviews</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {!reviews.length && <p className="text-muted">No reviews yet.</p>}
            {reviews.map((r) => (
              <figure key={r.id} className="rounded-xl border border-line bg-card p-5">
                <p aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}</p>
                <blockquote className="my-3 text-muted">{r.body}</blockquote>
                <figcaption>{r.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
        <section id="contact" className={section}>
          <h2 className={h2}>Contact</h2>
          <p className="mb-6 text-muted">
            {s.contact_email ? <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a> : "Send us a message."}
            {s.social_url && <> <a href={s.social_url} className="ml-4 underline">Follow us</a></>}
          </p>
          <ContactForm />
        </section>
      </main>
      <footer className="border-t border-line px-6 py-10 text-sm text-muted">
        <div className="mx-auto max-w-5xl space-y-4">
          <p className="font-display text-2xl text-paper">{s.name}</p>
          <nav className="flex flex-wrap gap-4">{nav}</nav>
          <details><summary>Privacy Policy</summary><p className="whitespace-pre-wrap">{s.privacy || "Draft: we store your email, username, registration progress and messages you send. Contact us to have them deleted."}</p></details>
          <details><summary>Terms and Conditions</summary><p className="whitespace-pre-wrap">{s.terms || "Draft: registering does not guarantee that any wish will be fulfilled."}</p></details>
          <p>© {new Date().getFullYear()} {s.name}</p>
        </div>
      </footer>
    </>
  );
}
