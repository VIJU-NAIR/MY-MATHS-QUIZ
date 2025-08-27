import { getLang } from "../../src/lib/lang.js";

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Not allowed", { status: 405 });
  const update = await req.json();
  const lang = getLang();

  const msg = update?.message;
  const text = msg?.text || "";
  const chatId = msg?.chat?.id;

  if (!chatId) return new Response("OK");

  const reply = async (text: string) => fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text })
  });

  if (text.startsWith("/start")) {
    await reply(lang === "ml" ? "ഹലോ! ക്വിസ് പ്രതിവാരം 4 തവണ ലഭിക്കും." : "Hello! You’ll receive 4 quizzes per week here.");
  } else if (text.startsWith("/lang ml")) {
    process.env.DEFAULT_LANG = "ml";
    await reply("ഭാഷ മലയാളമായി മാറ്റി.");
  } else if (text.startsWith("/lang en")) {
    process.env.DEFAULT_LANG = "en";
    await reply("Language set to English.");
  } else if (text.startsWith("/stats")) {
    await reply("✅ Bot is active. Quizzes scheduled Mon, Tue, Thu, Sat 10:00 IST.");
  }

  return new Response("OK");
}