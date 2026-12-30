"use client";
import { useRef, useState } from "react";

type Props = { src: string | null; poster: string | null; opacity: number };

export default function Hero({ src, poster, opacity }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [withSound, setWithSound] = useState(false);
  const style = { opacity: opacity / 100 };

  function toggle() {
    const video = ref.current;
    if (!video) return;
    if (withSound && !video.paused) {
      video.pause();
      setWithSound(false);
      return;
    }
    video.muted = false;
    video.currentTime = 0;
    video.play().then(() => setWithSound(true)).catch(() => setWithSound(false));
  }

  return (
    <section id="home" className="relative flex min-h-svh items-end justify-center overflow-hidden bg-ink">
      {src ? (
        <video ref={ref} src={src} poster={poster ?? undefined} autoPlay muted loop playsInline preload="auto"
          style={style} className="absolute inset-0 h-full w-full object-cover" />
      ) : poster ? (
        <img src={poster} alt="" style={style} className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
      {/* Feathered black fade into the page */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
      <div className="relative flex gap-3 px-6 pb-20">
        {src && (
          <button onClick={toggle} className="min-w-28 rounded-md border border-white/40 bg-black/30 px-6 py-3 text-sm font-semibold backdrop-blur">
            {withSound ? "Pause" : "Play"}
          </button>
        )}
        <a href="#make-a-wish" className="rounded-md bg-paper px-6 py-3 text-sm font-semibold text-ink">Make a Wish</a>
      </div>
    </section>
  );
}
