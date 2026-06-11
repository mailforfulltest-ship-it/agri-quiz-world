function readRequired(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not configured.`);
  }
  return value;
}

function readNumberList(name: string) {
  return (process.env[name] || "")
    .split(",")
    .map((item) => Number(item.trim()))
    .filter((item) => Number.isFinite(item));
}

function readStringList(name: string) {
  return (process.env[name] || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getBotConfig() {
  return {
    telegramToken: readRequired("TELEGRAM_BOT_TOKEN"),
    webhookSecret: process.env.WEBHOOK_SECRET?.trim() || "",
    adminIds: readNumberList("ADMIN_IDS"),
    mongoUri: process.env.MONGO_URI?.trim() || "",
    mongoDbName: process.env.MONGO_DB_NAME?.trim() || "agri_learning_point_bot",
    publicAppUrl: process.env.NEXT_PUBLIC_APP_URL?.trim() || "",
    geminiApiKeys: readStringList("GEMINI_API_KEYS"),
    openRouterApiKey: process.env.OPENROUTER_API_KEY?.trim() || "",
    nvidiaApiKey: process.env.NVIDIA_API_KEY?.trim() || "",
    razorpayKeyId: process.env.RAZORPAY_KEY_ID?.trim() || "",
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET?.trim() || ""
  };
}

export function isAdmin(telegramId?: number) {
  if (!telegramId) return false;
  const admins = getBotConfig().adminIds;
  return admins.length === 0 || admins.includes(telegramId);
}
