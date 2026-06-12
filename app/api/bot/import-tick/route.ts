import { NextResponse } from "next/server";
import { getBotConfig } from "@/lib/bot/env";
import { processDueImportJob } from "@/lib/bot/import-queue";
import { getBotStore } from "@/lib/bot/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { webhookSecret } = getBotConfig();
  const auth = request.headers.get("authorization") || "";
  if (webhookSecret && auth !== `Bearer ${webhookSecret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const store = await getBotStore();
  const result = await processDueImportJob(store);
  return NextResponse.json({ ok: true, processed: Boolean(result), job: result });
}

export async function GET() {
  return NextResponse.json({ ok: true, route: "bot-import-tick", method: "POST" });
}
