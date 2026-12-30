/** The few Telegram calls the contact flow needs. Server only. */
export const escaped = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Resolves to the HTTP status and result. Throws only when Telegram can't be reached. */
export async function telegram(method: string, body: Record<string, unknown>, signal = AbortSignal.timeout(8000)) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal, cache: "no-store",
  });
  const json = await res.json().catch(() => null) as { result?: { message_id: number } } | null;
  return { ok: res.ok, status: res.status, result: json?.result };
}
