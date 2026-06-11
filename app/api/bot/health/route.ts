import { NextResponse } from "next/server";
import { getBotConfig } from "@/lib/bot/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const config = getBotConfig();
  return NextResponse.json({
    ok: true,
    telegram: Boolean(config.telegramToken),
    admins: config.adminIds.length,
    mongo: Boolean(config.mongoUri),
    ai: {
      gemini: config.geminiApiKeys.length,
      openRouter: Boolean(config.openRouterApiKey),
      nvidia: Boolean(config.nvidiaApiKey)
    }
  });
}
