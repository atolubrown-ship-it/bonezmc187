export type Draft = { name: string; body: string; rating: number };

const pick = (o: Record<string, unknown>, keys: string[]) => keys.map((k) => o[k]).find((v) => v !== undefined && v !== null);
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const key = (r: { name: string; body: string }) => JSON.stringify([r.name, r.body].map((s) => s.trim().replace(/\s+/g, " ").toLowerCase()));

export function parseReviews(source: string): { valid: Draft[]; invalid: string[] } {
  if (!source.trim()) throw new Error("That file is empty.");
  let json: unknown;
  try { json = JSON.parse(source.replace(/^\uFEFF/, "")); } catch { throw new Error("That file isn’t valid JSON."); }
  const list = Array.isArray(json) ? json
    : json && typeof json === "object" ? pick(json as Record<string, unknown>, ["reviews", "drafts", "items", "data"]) : null;
  if (!Array.isArray(list) || !list.length) throw new Error("No list of reviews was found in that file.");
  if (list.length > 500) throw new Error("Import 500 reviews or fewer at a time.");
  const valid: Draft[] = [], invalid: string[] = [];
  list.forEach((item, i) => {
    const o = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const name = text(pick(o, ["name", "username", "author", "reviewer", "reviewerName", "displayName", "display_name"]));
    const body = text(pick(o, ["body", "text", "review", "reviewText", "review_text", "content", "comment", "message"]));
    const rating = Number(pick(o, ["rating", "stars", "score"]));
    const missing = [!name && "name", !body && "review text", !(Number.isInteger(rating) && rating >= 1 && rating <= 5) && "rating 1–5"].filter(Boolean);
    if (missing.length) invalid.push(`Entry ${i + 1}: needs ${missing.join(", ")}`);
    else valid.push({ name, body, rating });
  });
  return { valid, invalid };
}

export function newOnly(existing: { name: string; body: string }[], incoming: Draft[]) {
  const seen = new Set(existing.map(key));
  return incoming.filter((r) => !seen.has(key(r)) && !!seen.add(key(r)));
}
