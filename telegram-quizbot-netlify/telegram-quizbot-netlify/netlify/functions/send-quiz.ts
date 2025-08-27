import fetch from "node-fetch";
import { pickQuizSet } from "../../src/lib/select.js";
import { getLang } from "../../src/lib/lang.js";

const API = "https://api.telegram.org/bot" + process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID!;

export default async () => {
  const lang = getLang();
  const set = pickQuizSet(20, 12, 8);

  const intro = lang === "ml"
    ? "📘 ആഴ്ച്ചയിലെ ക്വിസ് തുടങ്ങി! 20 MCQ (മിതമായ + പ്രയാസം). വിജയാശംസകൾ!"
    : "📘 Weekly quiz is live! 20 MCQs (moderate + tough). All the best!";

  await fetch(`${API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT_ID, text: intro })
  });

  for (const [i, q] of set.entries()) {
    await fetch(`${API}/sendPoll`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        question: q.q[lang].slice(0, 300),
        options: q.options[lang],
        type: "quiz",
        correct_option_id: q.answerIndex,
        is_anonymous: false,
        explanation: (q.solution[lang] || "").slice(0, 200),
        explanation_parse_mode: "HTML",
        open_period: 60
      })
    });

    await new Promise(r => setTimeout(r, 1000));
  }

  return new Response("OK");
}