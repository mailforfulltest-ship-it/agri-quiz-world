import { generateAiQuiz } from "./ai";
import { isAdmin } from "./env";
import { buildQuizHtml, buildSimplePdf } from "./exports";
import { getBotStore } from "./store";
import { answerCallbackQuery, sendDocument, sendMessage, sendQuizPoll } from "./telegram";
import { importTestbookQuiz } from "./testbook";
import type { BotGroup, LiveSession, Quiz, TelegramCallbackQuery, TelegramMessage, TelegramUpdate, UserState } from "./types";

const activeTimers = new Map<string, ReturnType<typeof setTimeout>>();

export async function handleTelegramUpdate(update: TelegramUpdate) {
  if (update.callback_query) {
    await handleCallback(update.callback_query);
    return;
  }
  if (update.message) {
    await handleMessage(update.message);
  }
}

async function handleMessage(message: TelegramMessage) {
  const text = (message.text || "").trim();
  const userId = message.from?.id;
  if (!userId) return;

  if (text.startsWith("/")) {
    await handleCommand(message, text.split(/\s+/)[0].toLowerCase(), text);
    return;
  }

  const store = await getBotStore();
  const state = await store.getState(userId);
  if (!state) return;

  if (state.mode === "add_group_exam") {
    const chatId = Number(state.data.chatId);
    const title = String(state.data.title || "Telegram Group");
    const group = createGroup(chatId, title, userId, text);
    await store.saveGroup(group);
    await store.clearState(userId);
    await sendMessage(message.chat.id, `Group saved: <b>${escapeHtml(title)}</b>\nExam/category: <b>${escapeHtml(text)}</b>`);
    return;
  }

  if (state.mode === "start_test_name") {
    const quiz = await store.findQuizByTitle(userId, text);
    if (!quiz) {
      await sendMessage(message.chat.id, `Test nahi mila: <b>${escapeHtml(text)}</b>\nPehle /testbook, /ai ya /create se quiz save karein.`);
      return;
    }
    await store.setState(updateState(userId, "start_test_group", { quizId: quiz.id }));
    await askGroupSelection(userId, message.chat.id, "Kis group me live test start karna hai?");
    return;
  }

  if (state.mode === "testbook_exam") {
    await store.setState(updateState(userId, "testbook_name", { exam: text }));
    await sendMessage(message.chat.id, "Testbook test ka exact name bhejiye.");
    return;
  }

  if (state.mode === "testbook_name") {
    const exam = String(state.data.exam || "");
    const quiz = await importTestbookQuiz({ ownerTelegramId: userId, exam, testName: text });
    await store.saveQuiz(quiz);
    await store.setState(updateState(userId, "testbook_mode", { quizId: quiz.id }));
    await sendMessage(
      message.chat.id,
      `Imported draft ready: <b>${escapeHtml(quiz.title)}</b>\nAb mode choose karein:`,
      {
        inline_keyboard: [
          [{ text: "Live Test", callback_data: "mode:live" }],
          [{ text: "Same Testbook Format", callback_data: "mode:html" }],
          [{ text: "Save to Question Bank", callback_data: "mode:save" }]
        ]
      }
    );
    return;
  }

  if (state.mode === "ai_exam") {
    await store.setState(updateState(userId, "ai_subject", { exam: text }));
    await sendMessage(message.chat.id, "Subject/topic bhejiye. Mixed full paper ke liye <b>full</b> likhiye.");
    return;
  }

  if (state.mode === "ai_subject") {
    await store.setState(updateState(userId, "ai_count", { ...state.data, subject: text.toLowerCase() === "full" ? "" : text }));
    await sendMessage(message.chat.id, "Kitne questions generate karne hain? Example: 25, 50, 100");
    return;
  }

  if (state.mode === "ai_count") {
    const count = Math.max(1, Math.min(Number(text) || 10, 100));
    const quiz = await generateAiQuiz({
      ownerTelegramId: userId,
      exam: String(state.data.exam || "Agriculture Exam"),
      subject: String(state.data.subject || ""),
      questionCount: count,
      language: "bilingual",
      difficulty: "mixed"
    });
    await store.saveQuiz(quiz);
    await store.clearState(userId);
    await sendMessage(
      message.chat.id,
      `AI draft ready: <b>${escapeHtml(quiz.title)}</b>\nQuestions: ${quiz.questions.length}\nStatus: admin review required.`,
      {
        inline_keyboard: [
          [{ text: "Start Live Test", callback_data: `quizlive:${quiz.id}` }],
          [{ text: "Export HTML", callback_data: `exporthtml:${quiz.id}` }],
          [{ text: "Export PDF", callback_data: `exportpdf:${quiz.id}` }]
        ]
      }
    );
  }
}

async function handleCommand(message: TelegramMessage, command: string, fullText: string) {
  const userId = message.from?.id;
  if (!userId) return;
  const store = await getBotStore();

  if (command === "/cancel") {
    await store.clearState(userId);
    await sendMessage(message.chat.id, "Current process cancel ho gaya.");
    return;
  }

  if (command === "/start" || command === "/help") {
    await sendMessage(message.chat.id, buildHelpText(), mainMenu());
    return;
  }

  if (!isAdmin(userId)) {
    await sendMessage(message.chat.id, "Ye professional bot abhi admin-only mode me hai.");
    return;
  }

  if (command === "/addgroup") {
    if (message.chat.type === "private") {
      await sendMessage(message.chat.id, "Bot ko group me add karke admin banaiye, phir group me /addgroup command bhejiye.");
      return;
    }
    await store.setState(
      updateState(userId, "add_group_exam", { chatId: message.chat.id, title: message.chat.title || "Telegram Group" })
    );
    await sendMessage(message.chat.id, "Group link ho raha hai. Is group ka exam/category name bhejiye.");
    return;
  }

  if (command === "/mygroups") {
    const groups = await store.listGroups(userId);
    await sendMessage(
      message.chat.id,
      groups.length
        ? groups
            .map((group, index) => `${index + 1}. <b>${escapeHtml(group.title)}</b>\nExam: ${escapeHtml(group.exam || "-")}\nTimer: ${group.defaultTimerSeconds}s`)
            .join("\n\n")
        : "Abhi koi group linked nahi hai. Group me /addgroup bhejiye."
    );
    return;
  }

  if (command === "/testbook") {
    await store.setState(updateState(userId, "testbook_exam", {}));
    await sendMessage(message.chat.id, "Testbook section ON. Exam name bhejiye.");
    return;
  }

  if (command === "/starttest") {
    const title = fullText.replace(/^\/starttest/i, "").trim();
    if (title) {
      const quiz = await store.findQuizByTitle(userId, title);
      if (!quiz) {
        await sendMessage(message.chat.id, `Test nahi mila: <b>${escapeHtml(title)}</b>`);
        return;
      }
      await store.setState(updateState(userId, "start_test_group", { quizId: quiz.id }));
      await askGroupSelection(userId, message.chat.id, "Kis group me live test start karna hai?");
      return;
    }
    await store.setState(updateState(userId, "start_test_name", {}));
    await sendMessage(message.chat.id, "Test/paper name bhejiye.");
    return;
  }

  if (command === "/ai" || command === "/fullpaper" || command === "/subjectpaper") {
    await store.setState(updateState(userId, "ai_exam", {}));
    await sendMessage(message.chat.id, "AI paper generator ON. Exam name bhejiye.");
    return;
  }

  if (command === "/mystore") {
    const quizzes = await store.listQuizzes(userId);
    await sendMessage(
      message.chat.id,
      quizzes.length
        ? quizzes
            .slice(0, 20)
            .map((quiz, index) => `${index + 1}. <b>${escapeHtml(quiz.title)}</b>\nID: <code>${quiz.id}</code>\nQuestions: ${quiz.questions.length}`)
            .join("\n\n")
        : "Aapke store me abhi koi quiz nahi hai."
    );
    return;
  }

  if (command === "/html" || command === "/pdf") {
    const query = fullText.replace(/^\/(html|pdf)/i, "").trim();
    if (!query) {
      await sendMessage(message.chat.id, `Usage: ${command} quiz_id_or_test_name`);
      return;
    }
    const quiz = (await store.getQuiz(query)) || (await store.findQuizByTitle(userId, query));
    if (!quiz) {
      await sendMessage(message.chat.id, "Quiz nahi mila.");
      return;
    }
    await deliverExport(message.chat.id, quiz, command === "/html" ? "html" : "pdf");
    return;
  }

  if (command === "/settings" || command === "/groupsettings") {
    await sendMessage(
      message.chat.id,
      "Settings ready:\n- timer per test se pehle pucha jayega\n- leaderboard ON\n- auto HTML/PDF ON\n- admin-only start ON\nDetailed editable settings next iteration me add karenge."
    );
    return;
  }

  await sendMessage(message.chat.id, "Command samajh nahi aaya. /help bhejiye.");
}

async function handleCallback(callback: TelegramCallbackQuery) {
  const data = callback.data || "";
  const userId = callback.from.id;
  const chatId = callback.message?.chat.id || userId;
  const store = await getBotStore();
  const state = await store.getState(userId);

  await answerCallbackQuery(callback.id);

  if (data.startsWith("quizlive:")) {
    const quizId = data.replace("quizlive:", "");
    await store.setState(updateState(userId, "start_test_group", { quizId }));
    await askGroupSelection(userId, chatId, "Kis group me live test start karna hai?");
    return;
  }

  if (data.startsWith("exporthtml:") || data.startsWith("exportpdf:")) {
    const [kind, quizId] = data.split(":");
    const quiz = await store.getQuiz(quizId);
    if (!quiz) {
      await sendMessage(chatId, "Quiz nahi mila.");
      return;
    }
    await deliverExport(chatId, quiz, kind === "exporthtml" ? "html" : "pdf");
    return;
  }

  if (data === "menu:testbook") {
    await store.setState(updateState(userId, "testbook_exam", {}));
    await sendMessage(chatId, "Testbook section ON. Exam name bhejiye.");
    return;
  }

  if (data === "menu:starttest") {
    await store.setState(updateState(userId, "start_test_name", {}));
    await sendMessage(chatId, "Test/paper name bhejiye.");
    return;
  }

  if (data === "menu:ai") {
    await store.setState(updateState(userId, "ai_exam", {}));
    await sendMessage(chatId, "AI paper generator ON. Exam name bhejiye.");
    return;
  }

  if (!state) return;

  if (data === "mode:html") {
    const quiz = await store.getQuiz(String(state.data.quizId || ""));
    if (!quiz) return;
    await store.clearState(userId);
    await deliverExport(chatId, quiz, "html");
    await deliverExport(chatId, quiz, "pdf");
    return;
  }

  if (data === "mode:save") {
    await store.clearState(userId);
    await sendMessage(chatId, "Quiz question bank me draft ke रूप me save ho gaya. /mystore se dekh sakte hain.");
    return;
  }

  if (data === "mode:live") {
    await store.setState(updateState(userId, "testbook_group", { quizId: state.data.quizId }));
    await askGroupSelection(userId, chatId, "Kis group me Testbook live test start karna hai?");
    return;
  }

  if (data.startsWith("group:")) {
    const selectedChatId = Number(data.replace("group:", ""));
    const mode = state.mode === "testbook_group" ? "testbook_timer" : "start_test_timer";
    await store.setState(updateState(userId, mode, { ...state.data, chatId: selectedChatId }));
    await askTimer(chatId);
    return;
  }

  if (data.startsWith("timer:")) {
    const seconds = Number(data.replace("timer:", ""));
    const quiz = await store.getQuiz(String(state.data.quizId || ""));
    const selectedChatId = Number(state.data.chatId);
    if (!quiz || !selectedChatId) {
      await sendMessage(chatId, "Live test start nahi ho paya. /starttest dobara try karein.");
      return;
    }
    await store.clearState(userId);
    await startLiveQuiz(quiz, selectedChatId, seconds);
    await sendMessage(chatId, `Live test started: <b>${escapeHtml(quiz.title)}</b>\nTimer: ${seconds}s`);
  }
}

async function askGroupSelection(ownerTelegramId: number, chatId: number, text: string) {
  const store = await getBotStore();
  const groups = await store.listGroups(ownerTelegramId);
  if (groups.length === 0) {
    await sendMessage(chatId, "Pehle group me bot add karke /addgroup command bhejiye.");
    return;
  }
  await sendMessage(chatId, text, {
    inline_keyboard: groups.slice(0, 20).map((group) => [
      { text: group.title.slice(0, 45), callback_data: `group:${group.chatId}` }
    ])
  });
}

async function askTimer(chatId: number) {
  await sendMessage(chatId, "Live test start karne se pehle timer choose karein:", {
    inline_keyboard: [
      [
        { text: "15 sec", callback_data: "timer:15" },
        { text: "30 sec", callback_data: "timer:30" },
        { text: "45 sec", callback_data: "timer:45" }
      ],
      [
        { text: "60 sec", callback_data: "timer:60" },
        { text: "90 sec", callback_data: "timer:90" }
      ]
    ]
  });
}

async function startLiveQuiz(quiz: Quiz, chatId: number, timerSeconds: number) {
  const now = new Date().toISOString();
  const session: LiveSession = {
    id: `live_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    quizId: quiz.id,
    chatId,
    title: quiz.title,
    timerSeconds,
    status: "running",
    currentQuestionIndex: 0,
    scores: {},
    createdAt: now,
    updatedAt: now
  };
  const store = await getBotStore();
  await store.saveLiveSession(session);
  await sendMessage(chatId, `Starting live test: <b>${escapeHtml(quiz.title)}</b>\nQuestions: ${quiz.questions.length}\nTimer: ${timerSeconds}s`);
  await sendQuestionAndScheduleNext(session, quiz);
}

async function sendQuestionAndScheduleNext(session: LiveSession, quiz: Quiz) {
  const question = quiz.questions[session.currentQuestionIndex];
  if (!question) {
    await finishLiveQuiz(session, quiz);
    return;
  }
  const correctIndex = question.options.findIndex((option) => option.key === question.correctOption);
  await sendQuizPoll(
    session.chatId,
    `Q${session.currentQuestionIndex + 1}/${quiz.questions.length}. ${question.text}`.slice(0, 300),
    question.options.map((option) => option.text.slice(0, 100)),
    Math.max(0, correctIndex),
    session.timerSeconds,
    question.explanation?.slice(0, 200)
  );

  const nextTimer = setTimeout(async () => {
    const store = await getBotStore();
    const updated = { ...session, currentQuestionIndex: session.currentQuestionIndex + 1, updatedAt: new Date().toISOString() };
    await store.saveLiveSession(updated);
    await sendQuestionAndScheduleNext(updated, quiz);
  }, session.timerSeconds * 1000 + 2500);
  activeTimers.set(session.id, nextTimer);
}

async function finishLiveQuiz(session: LiveSession, quiz: Quiz) {
  const store = await getBotStore();
  await store.saveLiveSession({ ...session, status: "finished", updatedAt: new Date().toISOString() });
  const timer = activeTimers.get(session.id);
  if (timer) clearTimeout(timer);
  activeTimers.delete(session.id);

  await sendMessage(
    session.chatId,
    `Test complete: <b>${escapeHtml(quiz.title)}</b>\n\nFinal leaderboard automatic scoring hook next iteration me poll_answer updates se connect hoga.\nHTML/PDF export bhej raha hoon.`
  );
  await deliverExport(session.chatId, quiz, "html");
  await deliverExport(session.chatId, quiz, "pdf");
}

async function deliverExport(chatId: number, quiz: Quiz, kind: "html" | "pdf") {
  if (kind === "html") {
    await sendDocument(chatId, `${safeFileName(quiz.title)}.html`, Buffer.from(buildQuizHtml(quiz), "utf8"), "Same-format HTML test ready.");
    return;
  }
  await sendDocument(chatId, `${safeFileName(quiz.title)}.pdf`, buildSimplePdf(quiz), "PDF export ready.");
}

function mainMenu() {
  return {
    inline_keyboard: [
      [
        { text: "Start Live Test", callback_data: "menu:starttest" },
        { text: "Testbook", callback_data: "menu:testbook" }
      ],
      [{ text: "AI Paper Generator", callback_data: "menu:ai" }]
    ]
  };
}

function buildHelpText() {
  return [
    "<b>Agri Learning Point Professional Quiz Bot</b>",
    "",
    "<b>Group</b>",
    "/addgroup - current group ko bot se link karein",
    "/mygroups - linked groups list",
    "",
    "<b>Live Test</b>",
    "/starttest - test name dekar group live quiz start",
    "/schedule - scheduled quiz flow",
    "/pause /resume /stop /fast /slow - live controls",
    "",
    "<b>Testbook</b>",
    "/testbook - exam name, test name, then Live Test ya Same Testbook Format",
    "",
    "<b>AI</b>",
    "/ai - AI se full/subject paper draft generate",
    "/fullpaper - full length paper",
    "/subjectpaper - subject-wise paper",
    "",
    "<b>Exports</b>",
    "/html quiz_id_or_name - playable HTML",
    "/pdf quiz_id_or_name - question PDF",
    "/mystore - saved quizzes"
  ].join("\n");
}

function createGroup(chatId: number, title: string, ownerTelegramId: number, exam: string): BotGroup {
  const now = new Date().toISOString();
  return {
    chatId,
    title,
    ownerTelegramId,
    exam,
    defaultTimerSeconds: 30,
    leaderboardEnabled: true,
    autoPdfEnabled: true,
    autoHtmlEnabled: true,
    onlyAdminsCanStart: true,
    createdAt: now,
    updatedAt: now
  };
}

function updateState(telegramId: number, mode: UserState["mode"], data: Record<string, unknown>): UserState {
  return { telegramId, mode, data, updatedAt: new Date().toISOString() };
}

function safeFileName(value: string) {
  return value.replace(/[^a-z0-9._-]+/gi, "_").replace(/^_+|_+$/g, "").slice(0, 80) || "quiz";
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
