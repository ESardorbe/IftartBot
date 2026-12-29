# IftartBot

Sinfdoshlar orasida "Iftorlikka borasizmi?" so'rovnomasini o'tkazadigan Telegram bot. TypeScript va [node-telegram-bot-api](https://github.com/yagop/node-telegram-bot-api) bilan yozilgan.

## Qanday ishlaydi

1. Foydalanuvchi `/start` bosadi, bot kontakt yuborish tugmasini ko'rsatadi.
2. Kontakt kelgach, bot uch javobli so'rovnoma yuboradi.
3. Har bir ovoz ism bilan admin chatiga boradi. Bir kishining faqat birinchi ovozi hisobga olinadi.

Ovozlar faqat xotirada turadi: bot qayta ishga tushsa, ro'yxat bo'shaydi. Admin chatidagi xabarlar qoladi.

## Ishga tushirish

Node.js 20 yoki undan yangi versiya kerak.

```bash
npm install
cp .env.example .env   # TG_TOKEN va ADMIN_CHAT_ID ni to'ldiring
npm run dev
```

| O'zgaruvchi | Qayerdan olinadi |
|---|---|
| `TG_TOKEN` | [@BotFather](https://t.me/BotFather) |
| `ADMIN_CHAT_ID` | Ovozlar boradigan chat ID. Admin avval botga `/start` yuborgan bo'lishi kerak |

Serverda: `npm run build`, keyin `npm start`.

## Test

```bash
npm test
```

Testlar Telegram'ga ulanmaydi, token kerak emas.
