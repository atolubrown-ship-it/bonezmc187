/* eslint-disable @typescript-eslint/no-explicit-any */

// Translates text you wrote yourself (and reviews) into German with DeepL.
export async function refreshGerman(db: any) {
  const key = process.env.DEEPL_API_KEY;
  if (!key) return;
  const { data: s } = await db.from("site_settings").select("*").single();
  if (s?.language !== "de") return;
  const { data: reviews } = await db.from("reviews").select("id, body").eq("published", true);
  const fields = ["description", "about", "privacy", "terms", "email_footer"].filter((k) => s[k]);
  const source: string[] = [...fields.map((k) => s[k]), ...(reviews ?? []).map((r: any) => r.body)];
  const out: string[] = [];
  for (let i = 0; i < source.length; i += 40) {
    const res = await fetch(`https://${key.endsWith(":fx") ? "api-free" : "api"}.deepl.com/v2/translate`, {
      method: "POST",
      headers: { Authorization: `DeepL-Auth-Key ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text: source.slice(i, i + 40), target_lang: "DE", formality: "prefer_less" }),
    });
    if (!res.ok) throw new Error(`DeepL error ${res.status}`);
    out.push(...(await res.json()).translations.map((t: any) => t.text));
  }
  const german = {
    ...(s.german?.text ? { text: s.german.text } : {}),
    ...Object.fromEntries(fields.map((k, i) => [k, out[i]])),
    reviews: Object.fromEntries((reviews ?? []).map((r: any, i: number) => [r.id, out[fields.length + i]])),
  };
  const { error } = await db.from("site_settings").update({ german }).eq("id", 1);
  if (error) throw new Error(error.message);
}
