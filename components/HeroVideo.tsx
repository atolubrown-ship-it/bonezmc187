"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Frame, frameStyle } from "@/lib/media";

type Props = { src: string | null; poster: string | null; frame: Frame };

export default function Hero({ src, poster, frame }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [watching, setWatching] = useState(false);
  const style = frameStyle(frame);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    if (watching) {
      video.pause();
      setWatching(false);
      return;
    }
    if (video.muted) video.currentTime = 0;
    video.muted = false;
    video.play().then(() => setWatching(true)).catch(() => setWatching(false));
  }

  return (
    <section id="home" className="relative flex min-h-svh items-end justify-center overflow-hidden bg-ink">
      {src ? (
        <video ref={ref} src={src} poster={poster ?? undefined} autoPlay muted loop playsInline preload="auto"
          style={style} className="absolute inset-0 h-full w-full" />
      ) : poster ? <img src={poster} alt="" style={style} className="absolute inset-0 h-full w-full" /> : null}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
      <div className="relative flex flex-col items-center gap-4 px-6 pb-20">
        {src && (
          <motion.button whileTap={{ scale: 0.95 }} onClick={toggle}
            className="flex min-w-32 items-center justify-center gap-2 rounded-full border border-white/40 bg-black/30 px-6 py-2.5 text-sm font-semibold backdrop-blur">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={watching ? "pause" : "watch"} className="flex items-center gap-2"
                initial={{ opacity: 0, scale: 0.5, rotate: -45 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5, rotate: 45 }} transition={{ duration: 0.15 }}>
                <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                  <path d={watching ? "M2 1h3v12H2zM9 1h3v12H9z" : "M2 1l11 6-11 6z"} />
                </svg>
                {watching ? "Pause" : "Watch"}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        )}
        <a href="#make-a-wish" className="rounded-full bg-paper px-12 py-4 text-base font-semibold text-ink">Make a Wish</a>
      </div>
    </section>
  );
}
