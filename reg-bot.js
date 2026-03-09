/**
 * Ro'yxatdan o'tish boti
 * Ishlatish: node -r dotenv/config reg-bot.js
 */

const REG_TOKEN = process.env.TELEGRAM_REG_TOKEN;
const CHANNEL_ID = process.env.TELEGRAM_CHANNEL_ID;

if (!REG_TOKEN || !CHANNEL_ID) {
  console.error('❌ .env da TELEGRAM_REG_TOKEN va TELEGRAM_CHANNEL_ID bo\'lishi kerak');
  process.exit(1);
}

const API = `https://api.telegram.org/bot${REG_TOKEN}`;

// Foydalanuvchi holatlari
const sessions = {};

async function tg(method, body) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function sendMsg(chatId, text, extra = {}) {
  return tg('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', ...extra });
}

async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  const text = msg.text?.trim();
  if (!text) return;

  const session = sessions[chatId] || { step: 'idle' };

  if (text === '/start') {
    sessions[chatId] = { step: 'ask_name' };
    return sendMsg(chatId,
      `Salom! 👋\n\n<b>OpenBudget</b> — ovoz berish mukofot dasturiga xush kelibsiz!\n\nRo'yxatdan o'tish uchun <b>to'liq ismingizni</b> kiriting:`
    );
  }

  if (text === '/cancel') {
    delete sessions[chatId];
    return sendMsg(chatId, 'Bekor qilindi. /start orqali qayta boshlang.');
  }

  switch (session.step) {
    case 'ask_name': {
      sessions[chatId] = { step: 'ask_card', name: text };
      return sendMsg(chatId,
        `✅ Ism: <b>${text}</b>\n\n<b>Karta raqamingizni</b> kiriting:\n<i>Misol: 8600 1234 5678 9012</i>`
      );
    }

    case 'ask_card': {
      sessions[chatId] = { ...session, step: 'confirm', card: text };
      return sendMsg(chatId,
        `Ma'lumotlaringizni tasdiqlang:\n\n👤 <b>${session.name}</b>\n📱 <code>${text}</code>\n\nTo'g'rimi?`,
        {
          reply_markup: {
            keyboard: [['✅ Ha, tasdiqlash', '❌ Bekor qilish']],
            resize_keyboard: true,
            one_time_keyboard: true,
          },
        }
      );
    }

    case 'confirm': {
      if (text.includes('Ha')) {
        const { name, card } = session;
        delete sessions[chatId];

        const channelText = `#tolov\n\n👤 ${name}\n📲 Raqam: ${card}\n💰 Summa: 0 so'm\n🆔 ${userId}\n\n✅ Ro'yxatdan o'tdi`;
        await tg('sendMessage', { chat_id: CHANNEL_ID, text: channelText });

        return sendMsg(chatId,
          `🎉 <b>Muvaffaqiyatli ro'yxatdan o'tdingiz!</b>\n\nTez orada siz bilan bog'lanamiz.`,
          { reply_markup: { remove_keyboard: true } }
        );
      } else {
        delete sessions[chatId];
        return sendMsg(chatId,
          'Bekor qilindi. /start orqali qayta boshlang.',
          { reply_markup: { remove_keyboard: true } }
        );
      }
    }

    default:
      return sendMsg(chatId, '/start orqali boshlang.');
  }
}

// Long polling
let offset = 0;
async function poll() {
  try {
    const data = await tg('getUpdates', { offset, timeout: 30, allowed_updates: ['message'] });
    if (data.ok && data.result?.length) {
      for (const update of data.result) {
        offset = update.update_id + 1;
        if (update.message) handleMessage(update.message).catch(console.error);
      }
    }
  } catch (e) {
    console.error('Poll xatosi:', e.message);
  }
  setTimeout(poll, 100);
}

console.log('🤖 Ro\'yxat boti ishga tushdi!');
poll();
