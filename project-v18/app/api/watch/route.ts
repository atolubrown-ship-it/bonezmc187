import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

// GET: has this visitor watched this video? POST: record that they have.
async function handle(req: Request, record: boolean) {
  const video = (new URL(req.url).searchParams.get("v") ?? "").slice(0, 500);
  const jar = await cookies();
  const id = jar.get("vid")?.value ?? crypto.randomUUID();
  jar.set("vid", id, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || !video) return Response.json({ watched: false });
  const db = createClient(url, key, { auth: { persistSession: false } });
  const viewer = `cookie:${id}`;
  // The viewing lock is browser-cookie based only. A verified account is
  // used solely to display this browser's cookie ID in the admin user list.
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (token) {
    const { data } = await db.auth.getUser(token);
    if (data.user) {
      await db.from("profiles").update({ visitor_id: id }).eq("user_id", data.user.id);
    }
  }
  const found = await db.from("video_views").select("viewer").eq("video", video).eq("viewer", viewer).maybeSingle();
  const watched = !!found.data;
  if (record && !watched) {
    await db.from("video_views").insert({ viewer, video });
  }
  return Response.json({ watched });
}
export const GET = (req: Request) => handle(req, false);
export const POST = (req: Request) => handle(req, true);
