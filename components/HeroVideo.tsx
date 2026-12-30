"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Frame, frameStyle } from "@/lib/media";
import { supabase } from "@/lib/supabase";

type Props = { src: string | null; poster: string | null; frame: Frame };

async function watchApi(src: string, method: "GET" | "POST") {
  const token = (await supabase?.auth.getSession())?.data.session?.access_token;
  const res = await fetch(`/api/watch?v=${encodeURIComponent(src)}`, { method, cache: "no-store", keepalive: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {} });
  return (await res.json()) as { watched: boolean };
}

export default function Hero({ src, poster, frame }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  // "ready" = not yet watched. "done" = used up.
  const [state, setState] = useState<"checking" | "ready" | "playing" | "paused" | "done">("checking");
  const style = frameStyle(frame);
  const used = state === "done";
  const rewind = () => { if (ref.current) ref.current.currentTime = 0.1; };

  useEffect(() => {
    if (!src) return;
    watchApi(src, "GET").then((r) => setState(r.watched ? "done" : "ready")).catch(() => setState("ready"));
  }, [src]);

  function toggle() {
    const video = ref.current;
    if (!video || !src) return;
    if (state === "playing") {
      video.pause();
      setState("paused");
      return;
    }
    const first = state === "ready";
    video.play().then(() => {
      setState("playing");
      if (first) watchApi(src, "POST").catch(() => {});
    }).catch(() => {});
  }

  return (
    <section id="home" className="relative flex min-h-svh items-end justify-center overflow-hidden bg-ink">
      {/* Always on screen: the first frame is the thumbnail, before and after watching. */}
      {src ? (
        <video ref={ref} src={src} poster={poster ?? undefined} playsInline preload="auto" disablePictureInPicture disableRemotePlayback
          onLoadedMetadata={rewind} onEnded={() => { setState("done"); rewind(); }} onError={() => setState("done")}
          style={style} className="pointer-events-none absolute inset-0 h-full w-full" />
      ) : poster ? <img src={poster} alt="" style={style} className="absolute inset-0 h-full w-full" /> : null}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
      <div className="relative flex flex-col items-center gap-4 px-6 pb-20">
        {src && (
          <motion.button whileTap={{ scale: 0.95 }} onClick={toggle} disabled={used || state === "checking"}
            className="flex min-w-32 items-center justify-center gap-2 rounded-full border border-white/40 bg-black/30 px-6 py-2.5 text-sm font-semibold backdrop-blur disabled:cursor-not-allowed disabled:opacity-40">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={state === "playing" ? "pause" : "watch"} className="flex items-center gap-2"
                initial={{ opacity: 0, scale: 0.5, rotate: -45 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5, rotate: 45 }} transition={{ duration: 0.15 }}>
                <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                  <path d={state === "playing" ? "M2 1h3v12H2zM9 1h3v12H9z" : "M2 1l11 6-11 6z"} />
                </svg>
                {state === "playing" ? "Pause" : "Watch"}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        )}
        <a href="#make-a-wish" className="rounded-full bg-paper px-12 py-4 text-base font-semibold text-ink">Make a Wish</a>
      </div>
    </section>
  );
}
