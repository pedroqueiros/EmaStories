/**
 * Concept keyword -> ARASAAC pictogram (CC BY-NC-SA, Sergio Palao / ARASAAC). The browser only ever talks to us:
 * the lookup result is cached in D1 and the image is fetched and cached by Cloudflare, so the child's device
 * never contacts a third party.
 */
export async function findPictogram(db: D1Database, concept: string): Promise<Response | null> {
  const cached = await db.prepare("SELECT arasaac_id FROM pictogram_cache WHERE concept = ?").bind(concept).first<{ arasaac_id: number | null }>();
  let id: number | null | undefined;
  if (cached) {
    id = cached.arasaac_id;
  } else {
    id = await searchArasaac(concept.replace(/_/g, " "));
    // Only remember definite answers; a failed lookup (undefined) is retried next time.
    if (id !== undefined) await db.prepare("INSERT OR REPLACE INTO pictogram_cache (concept, arasaac_id) VALUES (?, ?)").bind(concept, id).run();
  }
  if (!id) return null;
  const img = await fetch(`https://static.arasaac.org/pictograms/${id}/${id}_300.png`, { cf: { cacheTtl: 604_800, cacheEverything: true } });
  if (!img.ok) return null;
  return new Response(img.body, { headers: { "content-type": "image/png", "cache-control": "private, max-age=604800", "x-content-type-options": "nosniff" } });
}

/** Returns an id, null for "searched, nothing found", or undefined when the lookup itself failed. */
async function searchArasaac(term: string): Promise<number | null | undefined> {
  try {
    const res = await fetch(`https://api.arasaac.org/v1/pictograms/en/bestsearch/${encodeURIComponent(term)}`, { cf: { cacheTtl: 86_400, cacheEverything: true } });
    if (res.status === 404) return null;
    if (!res.ok) return undefined;
    const list = (await res.json()) as { _id?: number }[];
    return list[0]?._id ?? null;
  } catch {
    return undefined;
  }
}
