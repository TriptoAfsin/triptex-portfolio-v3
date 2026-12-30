/** The few Telegram calls the contact flow needs. Server only. */
export type Entity = { type: string; offset: number; length: number; url?: string };
export type Message = { message_id: number; text?: string; entities?: Entity[]; chat: { id: number }; from?: { id: number }; reply_to_message?: Message };
export type Update = { update_id: number; message?: Message; callback_query?: { id: string; data?: string; from: { id: number }; message?: Message } };

export const escaped = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Resolves to the HTTP status and result. Throws only when Telegram can't be reached. */
export async function telegram<T = Message>(method: string, body: Record<string, unknown>, signal = AbortSignal.timeout(8000)) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal, cache: "no-store",
  });
  const json = await res.json().catch(() => null) as { result?: T } | null;
  return { ok: res.ok, status: res.status, result: json?.result };
}
