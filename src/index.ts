import "dotenv/config";
import { run } from "node-telegram-bot-api/node";
import { createBot } from "./bot";

const { TG_TOKEN, ADMIN_CHAT_ID } = process.env;
if (!TG_TOKEN || !ADMIN_CHAT_ID) {
    console.error(".env faylida TG_TOKEN va ADMIN_CHAT_ID bo'lishi kerak (namuna: .env.example)");
    process.exit(1);
}

console.log("Bot ishga tushdi!");
run(createBot(TG_TOKEN, ADMIN_CHAT_ID)).catch((error) => {
    console.error("Bot to'xtadi:", error);
    process.exit(1);
});
