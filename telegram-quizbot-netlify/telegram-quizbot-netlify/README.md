# Telegram Quizbot (Netlify) — Quickstart

## 1) What you need
- Telegram bot token from @BotFather
- Your group chat id (e.g., -1001234...)
- Netlify account

## 2) Deploy
1. Upload this repo to GitHub.
2. On Netlify: New → Site from Git → select repo.
3. Set Environment Variables:
   - TELEGRAM_BOT_TOKEN
   - TELEGRAM_CHAT_ID
   - DEFAULT_LANG (ml or en)
4. Deploy.

The bot posts 4 times per week at 10:00 IST (Mon/Tue/Thu/Sat).

## 3) Add your questions
- Edit `src/data/questions.json` (sample included).
- Or run the builder: put your 5 PDFs in the root and run `npm run build:db` locally, then review the generated file.

## 4) Test locally
- Install: `npm i`
- Run: `netlify dev`
- Trigger function: open `/.netlify/functions/send-quiz` in browser.

## 5) Notes
- Telegram quiz polls limit: question 300 chars, explanation 200 chars.
- For long solutions, send a follow-up message after the poll.