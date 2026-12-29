import { Bot } from "node-telegram-bot-api";
import type { BotOptions } from "node-telegram-bot-api";

const ANSWERS = ["✅ Ha, albatta!", "🤔 Balki borarman", "❌ Yo‘q, bora olmayman"];

export function createBot(token: string, adminChatId: string, options?: BotOptions): Bot {
    const bot = new Bot(token, options);
    // Ovozlar faqat xotirada: bot qayta ishga tushsa, ro'yxat bo'shaydi
    const userVotes = new Map<number, string>();

    bot.command("start", async (ctx) => {
        await ctx.reply({ text: "Assalomu alaykum! Sinfdoshlar uchun iftorlik so‘rovnomasiga xush kelibsiz" });
        await ctx.reply({
            text: "Kontakt ma'lumotlaringizni yuboring",
            reply_markup: {
                keyboard: [[{ text: "📞 Kontaktni yuborish", request_contact: true }]],
                one_time_keyboard: true,
                resize_keyboard: true,
            },
        });
    });

    bot.on("message", async (ctx, next) => {
        const message = ctx.message;
        if (!message?.contact) return next();
        if (message.contact.user_id && userVotes.has(message.contact.user_id)) {
            await ctx.reply({ text: "Siz allaqachon ovoz bergansiz!" });
            return;
        }
        await ctx.api.sendPoll({
            chat_id: message.chat.id,
            question: "Iftorlikka borasizmi?",
            options: ANSWERS.map((text) => ({ text })),
            is_anonymous: false,
        });
    });

    bot.on("poll_answer", async (ctx) => {
        const vote = "poll_answer" in ctx.update ? ctx.update.poll_answer : undefined;
        const answer = ANSWERS[vote?.option_ids[0] ?? -1];
        // Ovoz qaytarib olinsa, option_ids bo'sh keladi
        if (!vote?.user || !answer || userVotes.has(vote.user.id)) return;

        userVotes.set(vote.user.id, answer);
        const name = [vote.user.first_name, vote.user.last_name].filter(Boolean).join(" ");
        await ctx.api.sendMessage({ chat_id: adminChatId, text: `${name} ovoz berdi: ${answer}` });
    });

    bot.catch((error) => console.error("Xabarni qayta ishlashda xatolik:", error));
    return bot;
}
