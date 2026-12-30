"use client";
import { useRef, useState } from "react";

export default function HeroVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="space-y-3">
      <video ref={ref} src={src} poster={poster} playsInline loop preload="metadata" className="w-full rounded-xl"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button className="rounded-md border border-line px-4 py-2 text-sm"
        onClick={() => (playing ? ref.current?.pause() : ref.current?.play())}>{playing ? "Pause video" : "Play video"}</button>
    </div>
  );
}
