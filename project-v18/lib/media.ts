import type { CSSProperties } from "react";

export type Frame = { hero_video_opacity: number; hero_fit: string; hero_zoom: number; hero_x: number; hero_y: number };

export const frameStyle = (f: Frame): CSSProperties => ({
  opacity: f.hero_video_opacity / 100,
  objectFit: f.hero_fit === "contain" ? "contain" : "cover",
  objectPosition: `${f.hero_x}% ${f.hero_y}%`,
  transform: `scale(${f.hero_zoom / 100})`,
  transformOrigin: `${f.hero_x}% ${f.hero_y}%`,
});
