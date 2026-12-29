import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createBot } from "../src/bot";

const ALI = { id: 7, is_bot: false, first_name: "Ali", last_name: "Valiyev" };
const chat = { id: 7, type: "private", first_name: "Ali" };

type Call = { method: string; body: Record<string, any> };
let calls: Call[];
let send: (update: object) => Promise<void>;

// Telegram o'rniga: so'rovlarni yozib oladi, internetga chiqmaydi
beforeEach(() => {
    calls = [];
    let id = 0;
    const bot = createBot("1:sinov", "99", {
        fetch: async (input, init) => {
            const request = new Request(input as string, init);
            const method = new URL(request.url).pathname.split("/").pop()!;
            const type = request.headers.get("content-type") ?? "";
            const raw = await request.text();
            const body = type.includes("json") ? JSON.parse(raw || "{}") : Object.fromEntries(new URLSearchParams(raw));
            if (method !== "getMe") calls.push({ method, body });
            const result = method === "getMe" ? { id: 1, is_bot: true, first_name: "Bot", username: "iftar_bot" } : { message_id: 1, date: 0, chat };
            return Response.json({ ok: true, result });
        },
    });
    send = (update) => bot.handleUpdate({ update_id: ++id, ...update } as never);
});

const message = (extra: object) => ({ message: { message_id: 1, date: 0, chat, from: ALI, ...extra } });
const vote = (option_ids: number[]) => ({ poll_answer: { poll_id: "1", user: ALI, option_ids } });

test("/start salomlashadi va kontakt so'raydi", async () => {
    await send(message({ text: "/start", entities: [{ type: "bot_command", offset: 0, length: 6 }] }));
    assert.deepEqual(calls.map((call) => call.method), ["sendMessage", "sendMessage"]);
    assert.match(JSON.stringify(calls[1]!.body.reply_markup), /request_contact/);
});

test("kontakt yuborilsa, so'rovnoma keladi", async () => {
    await send(message({ contact: { phone_number: "+998900000000", first_name: "Ali", user_id: ALI.id } }));
    assert.equal(calls[0]!.method, "sendPoll");
    assert.match(JSON.stringify(calls[0]!.body), /Balki borarman/);
});

test("ovoz adminga bir marta boradi, keyin qayta so'ralmaydi", async () => {
    await send(vote([0]));
    await send(vote([2]));
    assert.equal(calls.length, 1);
    assert.equal(String(calls[0]!.body.chat_id), "99");
    assert.equal(calls[0]!.body.text, "Ali Valiyev ovoz berdi: ✅ Ha, albatta!");

    await send(message({ contact: { phone_number: "+998900000000", first_name: "Ali", user_id: ALI.id } }));
    assert.equal(calls[1]!.body.text, "Siz allaqachon ovoz bergansiz!");
});

test("qaytarib olingan ovoz hisobga olinmaydi", async () => {
    await send(vote([]));
    assert.equal(calls.length, 0);
});
