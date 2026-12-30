/** Saves drafts through the small script in scripts/gmail-drafts, which runs in Tripto's own Google account. */
export type Draft = { to: string; subject: string; body: string; files: string[] };
type Answer = { ok: boolean; id?: string; missing?: string[] };

async function call(body: Record<string, unknown>): Promise<Answer> {
  const { GMAIL_SCRIPT_URL: url, GMAIL_SCRIPT_KEY: key } = process.env;
  if (!url || !key) return { ok: false };
  try {
    const res = await fetch(url, { method: "POST", body: JSON.stringify({ key, ...body }), signal: AbortSignal.timeout(20_000), cache: "no-store" });
    const json = await res.json() as Answer;
    if (!json.ok) console.error("gmail: draft refused");
    return json;
  } catch (e) {
    console.error("gmail: draft failed", e instanceof Error ? e.name : "unknown");
    return { ok: false };
  }
}

/** Replaces the draft with this id, or makes a new one. Without an id in the answer, nothing was saved. */
export const saveDraft = async (draft: Draft, id = "") => { const a = await call({ action: "save", id, ...draft }); return { id: a.ok ? a.id : undefined, missing: a.missing ?? [] }; };
export const deleteDraft = async (id: string) => (await call({ action: "delete", id })).ok;
