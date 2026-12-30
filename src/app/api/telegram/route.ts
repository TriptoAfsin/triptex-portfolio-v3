import { timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { changeReply, draftReply, dropReply, readShown } from "@/lib/reply";
import { telegram, type Message, type Update } from "@/lib/telegram";

export const maxDuration = 60;

const seen = new Set<number>();
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

/** Button presses and answers from Tripto. Anyone else gets nothing. */
export async function POST(request: Request) {
  const { TELEGRAM_WEBHOOK_SECRET: secret, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!secret || !chat || !same(request.headers.get("x-telegram-bot-api-secret-token") ?? "", secret)) return new Response(null, { status: 404 });
  const update = await request.json().catch(() => null) as Update | null;
  const press = update?.callback_query, message = press?.message ?? update?.message, from = press?.from ?? message?.from;
  // Telegram repeats an update until it gets a 200, so answer at once and never do the same one twice
  if (!update || !message || String(message.chat.id) !== chat || String(from?.id) !== chat || seen.has(update.update_id)) return new Response(null);
  seen.add(update.update_id); if (seen.size > 200) seen.delete(seen.values().next().value!);
  after(() => handle(press, message).catch(e => console.error("telegram: failed", e instanceof Error ? e.name : "unknown")));
  return new Response(null);
}

async function handle(press: Update["callback_query"], message: Message) {
  const chat_id = message.chat.id, say = (text: string, to: number) => telegram("sendMessage", { chat_id, text, disable_notification: true, reply_parameters: { message_id: to, allow_sending_without_reply: true } });
  if (press) {
    const shown = readShown(message);
    await telegram("answerCallbackQuery", { callback_query_id: press.id, text: !shown ? "This message is too old" : press.data === "again" ? "Writing..." : press.data === "save" ? "Saving..." : "Done" });
    if (!shown) return;
    if (press.data === "drop") { if (!(await dropReply(message, shown))) await say("I couldn't delete that draft. Please delete it in Gmail.", message.message_id); return; }
    if (press.data === "save") { if (!(await changeReply(message, shown, ""))) await say("I couldn't save that. Please copy the text.", message.message_id); return; }
    if (press.data === "again") {
      const original = message.reply_to_message, quote = original?.entities?.find(e => e.type === "blockquote" || e.type === "expandable_blockquote"), text = quote ? original!.text!.slice(quote.offset, quote.offset + quote.length) : original?.text;
      const { to, name, topic, draft } = shown.state;
      if (!text || !(await draftReply({ topic, name, email: to, text }, original!.message_id, { force: true, edit: message, draft }))) await say("I couldn't write that. Try again in a minute.", message.message_id);
    }
    return;
  }
  const words = message.text?.trim(), target = message.reply_to_message, shown = readShown(target);
  if (!words || !target || !shown?.body) return;
  await telegram("sendChatAction", { chat_id, action: "typing" });
  const done = await changeReply(target, shown, words);
  if (done) await telegram("setMessageReaction", { chat_id, message_id: message.message_id, reaction: [{ type: "emoji", emoji: "👍" }] });
  else await say("I couldn't change that. Your draft is as it was.", message.message_id);
}
