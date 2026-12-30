"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { frameStyle } from "@/lib/media";

export const DESIGN_KEYS = ["hero_video_url", "hero_image_url", "hero_video_opacity", "hero_fit", "hero_zoom", "hero_x", "hero_y",
  "sponsor_logos", "reviews_label", "policy_label", "reviews_color", "policy_color",
  "username_prefix", "username_digits"];

const box = "w-full rounded-md border border-line bg-charcoal px-3 py-2 text-base";
const btn = "rounded-md border border-line bg-card px-4 py-2 text-sm";

type Props = { settings: any; api: (body: object) => Promise<any>; publish: (data: object) => void };

export default function DesignTab({ settings, api, publish }: Props) {
  const [draft, setDraft] = useState<any>(() => Object.fromEntries(DESIGN_KEYS.map((k) => [k, settings[k]])));
  const [status, setStatus] = useState("");
  const set = (k: string, v: unknown) => setDraft((d: any) => ({ ...d, [k]: v }));

  async function upload(file: File, done: (url: string) => void) {
    if (file.size > 50 * 1024 * 1024) return setStatus("That file is over 50 MB.");
    setStatus("Uploading…");
    const ticket = await api({ action: "upload_url", data: { type: file.type } });
    if (!ticket || !supabase) return setStatus("Upload couldn’t start.");
    const { error } = await supabase.storage.from("media").uploadToSignedUrl(ticket.path, ticket.token, file);
    if (error) return setStatus(error.message);
    done(ticket.url);
    setStatus("Uploaded. Tap Publish to make it live.");
  }

  const input = (k: string, label: string, type = "text") => (
    <label className="block text-sm">{label}
      <input type={type} value={draft[k] ?? ""} className={type === "color" ? "block h-10 w-20" : box}
        onChange={(e) => set(k, type === "number" ? Number(e.target.value) : e.target.value)} />
    </label>
  );
  const slider = (k: string, label: string, min: number, max: number) => (
    <label className="block text-sm">{label}: {draft[k]}
      <input type="range" min={min} max={max} value={draft[k] ?? min} className="w-full" onChange={(e) => set(k, Number(e.target.value))} />
    </label>
  );

  return (
    <div className="space-y-4">
      <p role="status" className="text-sm text-muted">{status}</p>
      <h2>Hero video preview</h2>
      <div className="relative mx-auto aspect-[9/19] w-56 overflow-hidden rounded-3xl border border-line bg-ink">
        {draft.hero_video_url && <video src={draft.hero_video_url} autoPlay muted loop playsInline style={frameStyle(draft)} className="absolute inset-0 h-full w-full" />}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink to-transparent" />
      </div>
      <label className="block text-sm">Upload video (MP4, up to 50 MB)
        <input type="file" accept="video/mp4,video/quicktime" className={box}
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], (url) => set("hero_video_url", url))} />
      </label>
      {input("hero_video_url", "Or paste a video link")}
      <label className="block text-sm">Still image shown before and after watching
        <input type="file" accept="image/png,image/jpeg,image/webp" className={box}
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], (url) => set("hero_image_url", url))} />
      </label>
      {draft.hero_image_url && <button className={btn} onClick={() => set("hero_image_url", null)}>Remove still image</button>}
      <label className="block text-sm">Fit
        <select value={draft.hero_fit} className={box} onChange={(e) => set("hero_fit", e.target.value)}>
          <option value="cover">Fill the screen</option><option value="contain">Show the whole video</option>
        </select>
      </label>
      {slider("hero_zoom", "Zoom %", 50, 250)}
      {slider("hero_x", "Move left or right", 0, 100)}
      {slider("hero_y", "Move up or down", 0, 100)}
      {slider("hero_video_opacity", "Opacity", 0, 100)}

      <h2>Sponsor logos</h2>
      <input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Add sponsor logo" className={box}
        onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], (url) =>
          setDraft((d: any) => ({ ...d, sponsor_logos: [...d.sponsor_logos, url] })))} />
      <div className="flex flex-wrap gap-3">
        {draft.sponsor_logos?.map((url: string) => (
          <button key={url} className={btn} onClick={() => set("sponsor_logos", draft.sponsor_logos.filter((u: string) => u !== url))}>
            <img src={url} alt="Sponsor logo" className="h-8" />Remove
          </button>
        ))}
      </div>

      <h2>Side buttons</h2>
      {input("reviews_label", "Reviews button text")}{input("reviews_color", "Reviews button colour", "color")}
      {input("policy_label", "Policy button text")}{input("policy_color", "Policy button colour", "color")}

      <h2>Usernames</h2>
      {input("username_prefix", "First part (letters, numbers, - or _)")}
      {input("username_digits", "How many random digits (4 to 12)", "number")}
      <p className="text-sm text-muted">Example: {draft.username_prefix}{"562121839407".slice(0, Math.min(Math.max(draft.username_digits, 4), 12))}</p>

      <button className="w-full rounded-md bg-paper px-4 py-3 font-semibold text-ink" onClick={() => publish(draft)}>Publish</button>
    </div>
  );
}
