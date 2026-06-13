import type { TelegramReplyMarkup } from "./types";
import { getBotConfig } from "./env";

type TelegramApiResponse<T> = {
  ok: boolean;
  result?: T;
  description?: string;
};

async function telegramApi<T>(method: string, payload: Record<string, unknown>) {
  const { telegramToken } = getBotConfig();
  const response = await fetch(`https://api.telegram.org/bot${telegramToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = (await response.json()) as TelegramApiResponse<T>;
  if (!data.ok) {
    throw new Error(data.description || `Telegram ${method} failed.`);
  }
  return data.result as T;
}

export async function sendMessage(
  chatId: number,
  text: string,
  replyMarkup?: TelegramReplyMarkup
) {
  return telegramApi("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...(replyMarkup ? { reply_markup: replyMarkup } : {})
  });
}

export async function sendDocument(chatId: number, fileName: string, bytes: Buffer, caption?: string) {
  const { telegramToken } = getBotConfig();
  const form = new FormData();
  form.set("chat_id", String(chatId));
  if (caption) form.set("caption", caption);
  const fileBytes = new Uint8Array(bytes.byteLength);
  fileBytes.set(bytes);
  form.set("document", new Blob([fileBytes.buffer]), fileName);

  const response = await fetch(`https://api.telegram.org/bot${telegramToken}/sendDocument`, {
    method: "POST",
    body: form
  });
  const data = (await response.json()) as TelegramApiResponse<unknown>;
  if (!data.ok) {
    throw new Error(data.description || "Telegram sendDocument failed.");
  }
  return data.result;
}

export async function sendQuizPoll(
  chatId: number,
  question: string,
  options: string[],
  correctOptionId: number,
  openPeriod: number,
  explanation?: string
) {
  return telegramApi<{ poll: { id: string } }>("sendPoll", {
    chat_id: chatId,
    question,
    options,
    type: "quiz",
    correct_option_id: correctOptionId,
    is_anonymous: false,
    open_period: Math.max(5, Math.min(openPeriod, 600)),
    explanation
  });
}

export async function answerCallbackQuery(callbackQueryId: string, text?: string) {
  return telegramApi("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    ...(text ? { text } : {})
  });
}

export async function getChat(chatId: number) {
  return telegramApi<{ id: number; title?: string; username?: string; type: string }>("getChat", {
    chat_id: chatId
  });
}

export async function getChatMember(chatId: number, userId: number) {
  return telegramApi<{ status: string }>("getChatMember", {
    chat_id: chatId,
    user_id: userId
  });
}

export async function setWebhook(url: string, secretToken: string) {
  return telegramApi("setWebhook", {
    url,
    secret_token: secretToken,
    allowed_updates: ["message", "callback_query", "poll_answer"]
  });
}
