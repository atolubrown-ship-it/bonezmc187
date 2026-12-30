export default function Sponsors({ logos }: { logos: string[] }) {
  if (!logos.length) return null;
  const half = Array.from({ length: Math.ceil(8 / logos.length) }, () => logos).flat();
  return (
    <section aria-label="Sponsors" className="overflow-hidden py-8">
      <div className="marquee flex w-max items-center">
        {[...half, ...half].map((src, i) => (
          <img key={i} src={src} alt={i < logos.length ? "Sponsor logo" : ""} className="mr-14 h-10 w-28 object-contain" />
        ))}
      </div>
    </section>
  );
}
