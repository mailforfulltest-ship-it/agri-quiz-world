import { NextResponse } from "next/server";
import { getBotConfig } from "@/lib/bot/env";
import { handleTelegramUpdate } from "@/lib/bot/flow";
import type { TelegramUpdate } from "@/lib/bot/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { webhookSecret } = getBotConfig();
  const receivedSecret = request.headers.get("x-telegram-bot-api-secret-token") || "";
  if (webhookSecret && receivedSecret !== webhookSecret) {
    return NextResponse.json({ error: "Invalid Telegram webhook secret." }, { status: 401 });
  }

  const update = (await request.json()) as TelegramUpdate;
  await handleTelegramUpdate(update);
  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: true, route: "telegram-webhook" });
}
