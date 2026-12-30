import { after } from "next/server";
import { checkNote, readNote, TOPICS, type ContactNote } from "@/lib/contact";
import { suggestReply } from "@/lib/reply";
import { escaped, telegram } from "@/lib/telegram";

// the visitor waits only for the note itself; the suggested reply comes after the answer
export const maxDuration = 60;

const WINDOW = 10 * 60_000, PER_VISITOR = 5, PER_SERVER = 40;
const recent = new Map<string, number[]>();

/** Counts in this server's memory only: it slows a flood down, it is not an exact limit. */
function tooMany(visitor: string) {
  const since = Date.now() - WINDOW;
  let all = 0;
  for (const [who, times] of recent) {
    const kept = times.filter(t => t > since);
    if (kept.length) recent.set(who, kept); else recent.delete(who);
    all += kept.length;
  }
  const mine = recent.get(visitor) ?? [];
  if (mine.length >= PER_VISITOR || all >= PER_SERVER) return true;
  recent.set(visitor, [...mine, Date.now()]);
  return false;
}

const EMOJI: Record<(typeof TOPICS)[number], string> = {
  "a full-time role": "💼", "a part-time role": "🕒", "a contract": "📝", "a product to build": "🚀",
  "cleaning up an app": "🧹", "security advice": "🔒", "something else": "💬",
};

const plain = (s: string) => s;

/** The note as Tripto reads it. Without `rich` it has no markup at all. */
function letter(note: ContactNote, rich: boolean) {
  const topic = TOPICS.find(t => t === note.topic) ?? "something else";
  const safe = rich ? escaped : plain, bold = (s: string) => (rich ? `<b>${s}</b>` : s);
  return [
    `📬 ${bold("New note from your site")}`,
    "",
    `${EMOJI[topic]} ${bold("About:")} ${topic}`,
    `👤 ${bold("From:")} ${safe(note.name)}`,
    `✉️ ${bold("Reply to:")} ${safe(note.email)}`,
    "",
    rich ? `<blockquote>${safe(note.text)}</blockquote>` : note.text,
  ].join("\n");
}

/** Passes a note on to Tripto. On anything but 200 the form keeps the text and offers email instead. */
export async function POST(request: Request) {
  const json = request.headers.get("accept")?.includes("application/json");
  const reply = (status: number, message: string) =>
    json ? Response.json({ ok: status === 200 }, { status }) : new Response(message, { status });
  const failed = (status: number) => reply(status, "That didn't go through, sorry. Go back to send it by email instead.");

  if (request.headers.get("sec-fetch-site") === "cross-site") return failed(403);
  if (Number(request.headers.get("content-length")) > 40_000) return failed(413);
  const form = await request.formData().catch(() => null);
  if (!form) return failed(400);
  const note = readNote(form);
  // "website" is hidden from people, so only bots fill it in
  if (form.get("website") || Object.keys(checkNote(note)).length) return failed(422);
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return failed(429);

  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!token || !chat) { console.error("contact: delivery is not set up"); return failed(503); }
  const signal = AbortSignal.timeout(8000);
  const send = (rich: boolean) => telegram("sendMessage", {
    chat_id: chat,
    text: letter(note, rich),
    ...(rich && { parse_mode: "HTML" }),
    link_preview_options: { is_disabled: true },
  }, signal);
  try {
    let sent = await send(true);
    // 400 means the markup was refused, so send the bare words instead of losing the note
    if (sent.status === 400) sent = await send(false);
    if (sent.ok) {
      const id = sent.result?.message_id;
      if (id) after(() => suggestReply(note, id));
      return reply(200, "Got it. I'll write back, usually within a day.");
    }
    console.error("contact: delivery refused", sent.status);
  } catch (e) {
    // the error name only: the address holds the key
    console.error("contact: delivery failed", e instanceof Error ? e.name : "unknown");
  }
  return failed(502);
}
