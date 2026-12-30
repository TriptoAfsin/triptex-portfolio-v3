// Tells Telegram where to send button presses and answers. Add --off to stop.
const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_WEBHOOK_SECRET: secret_token } = process.env, off = process.argv.includes("--off"), url = "https://www.triptex.me/api/telegram";
if (!token || !secret_token) { console.log("TELEGRAM_BOT_TOKEN or TELEGRAM_WEBHOOK_SECRET is missing"); process.exit(1); }
const api = (m, b) => fetch(`https://api.telegram.org/bot${token}/${m}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(r => r.json());
if (!off) {
  const r = await fetch(url, { method: "POST", headers: { "x-telegram-bot-api-secret-token": secret_token }, body: "{}" });
  if (r.status !== 200) { console.log(`The site answered ${r.status}. Deploy it with the same TELEGRAM_WEBHOOK_SECRET first.`); process.exit(1); }
}
const r = off ? await api("deleteWebhook", {}) : await api("setWebhook", { url, secret_token, allowed_updates: ["message", "callback_query"], drop_pending_updates: true });
console.log(r.ok ? (off ? "Off" : "Connected") : `Refused: ${r.description}`);
