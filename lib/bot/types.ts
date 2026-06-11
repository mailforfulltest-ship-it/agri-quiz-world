export type BotMode =
  | "idle"
  | "add_group_exam"
  | "start_test_name"
  | "start_test_group"
  | "start_test_timer"
  | "testbook_exam"
  | "testbook_name"
  | "testbook_mode"
  | "testbook_group"
  | "testbook_timer"
  | "ai_menu"
  | "ai_exam"
  | "ai_subject"
  | "ai_count";

export type QuestionOption = {
  key: "A" | "B" | "C" | "D" | "E";
  text: string;
};

export type Question = {
  id: string;
  text: string;
  options: QuestionOption[];
  correctOption: QuestionOption["key"];
  explanation?: string;
  subject?: string;
  topic?: string;
  difficulty?: "easy" | "medium" | "hard";
  marks?: number;
  section?: string;
};

export type Quiz = {
  id: string;
  ownerTelegramId: number;
  title: string;
  exam?: string;
  source: "manual" | "ai" | "testbook" | "import";
  status: "draft" | "approved" | "archived";
  questions: Question[];
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
};

export type BotGroup = {
  chatId: number;
  title: string;
  ownerTelegramId: number;
  exam?: string;
  defaultTimerSeconds: number;
  leaderboardEnabled: boolean;
  autoPdfEnabled: boolean;
  autoHtmlEnabled: boolean;
  onlyAdminsCanStart: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserState = {
  telegramId: number;
  mode: BotMode;
  data: Record<string, unknown>;
  updatedAt: string;
};

export type LiveSession = {
  id: string;
  quizId: string;
  chatId: number;
  title: string;
  timerSeconds: number;
  status: "queued" | "running" | "paused" | "finished" | "stopped";
  currentQuestionIndex: number;
  scores: Record<string, { name: string; correct: number; total: number }>;
  createdAt: string;
  updatedAt: string;
};

export type TelegramMessage = {
  message_id: number;
  text?: string;
  chat: {
    id: number;
    type: "private" | "group" | "supergroup" | "channel";
    title?: string;
  };
  from?: {
    id: number;
    first_name?: string;
    username?: string;
  };
};

export type TelegramCallbackQuery = {
  id: string;
  data?: string;
  message?: TelegramMessage;
  from: {
    id: number;
    first_name?: string;
    username?: string;
  };
};

export type TelegramUpdate = {
  update_id: number;
  message?: TelegramMessage;
  callback_query?: TelegramCallbackQuery;
};

export type InlineKeyboardButton = {
  text: string;
  callback_data?: string;
  url?: string;
};

export type TelegramReplyMarkup = {
  inline_keyboard: InlineKeyboardButton[][];
};
