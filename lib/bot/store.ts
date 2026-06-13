import { getBotConfig } from "./env";
import type { BotGroup, LiveSession, Quiz, TestbookImportJob, UserState } from "./types";

type MongoClientLike = {
  db(name: string): DbLike;
};

type DbLike = {
  collection<T extends DocumentLike>(name: string): CollectionLike<T>;
};

type CollectionLike<T extends DocumentLike> = {
  findOne(filter: DocumentLike, options?: DocumentLike): Promise<T | null>;
  updateOne(filter: DocumentLike, update: DocumentLike, options?: DocumentLike): Promise<unknown>;
  deleteOne(filter: DocumentLike): Promise<unknown>;
  find(filter: DocumentLike, options?: DocumentLike): {
    sort(sort: DocumentLike): { toArray(): Promise<T[]> };
    toArray(): Promise<T[]>;
  };
};

let clientPromise: Promise<MongoClientLike> | null = null;

function createMemoryStore() {
  const states = new Map<number, UserState>();
  const groups = new Map<number, BotGroup>();
  const quizzes = new Map<string, Quiz>();
  const sessions = new Map<string, LiveSession>();
  const importJobs = new Map<string, TestbookImportJob>();

  return {
    async getState(telegramId: number) {
      return states.get(telegramId) || null;
    },
    async setState(state: UserState) {
      states.set(state.telegramId, state);
    },
    async clearState(telegramId: number) {
      states.delete(telegramId);
    },
    async saveGroup(group: BotGroup) {
      groups.set(group.chatId, group);
    },
    async listGroups(ownerTelegramId: number) {
      return [...groups.values()].filter((group) => group.ownerTelegramId === ownerTelegramId);
    },
    async getGroup(chatId: number) {
      return groups.get(chatId) || null;
    },
    async removeGroup(ownerTelegramId: number, chatId: number) {
      const group = groups.get(chatId);
      if (group?.ownerTelegramId === ownerTelegramId) groups.delete(chatId);
    },
    async saveQuiz(quiz: Quiz) {
      quizzes.set(quiz.id, quiz);
    },
    async findQuizByTitle(ownerTelegramId: number, title: string) {
      const normalized = title.trim().toLowerCase();
      return (
        [...quizzes.values()].find(
          (quiz) =>
            quiz.ownerTelegramId === ownerTelegramId &&
            quiz.title.trim().toLowerCase().includes(normalized)
        ) || null
      );
    },
    async listQuizzes(ownerTelegramId: number) {
      return [...quizzes.values()].filter((quiz) => quiz.ownerTelegramId === ownerTelegramId);
    },
    async getQuiz(quizId: string) {
      return quizzes.get(quizId) || null;
    },
    async saveLiveSession(session: LiveSession) {
      sessions.set(session.id, session);
    },
    async getLiveSession(sessionId: string) {
      return sessions.get(sessionId) || null;
    },
    async findActiveSessionByChat(chatId: number) {
      return (
        [...sessions.values()].find(
          (session) => session.chatId === chatId && ["queued", "running", "paused"].includes(session.status)
        ) || null
      );
    },
    async findSessionByPollId(pollId: string) {
      return [...sessions.values()].find((session) => Boolean(session.pollMap?.[pollId])) || null;
    },
    async saveImportJob(job: TestbookImportJob) {
      importJobs.set(job.id, job);
    },
    async getImportJob(jobId: string) {
      return importJobs.get(jobId) || null;
    },
    async listImportJobs(ownerTelegramId: number) {
      return [...importJobs.values()].filter((job) => job.ownerTelegramId === ownerTelegramId);
    },
    async findNextRunnableImportJob(nowIso: string) {
      return (
        [...importJobs.values()]
          .filter((job) => job.status === "queued" && job.schedule.startAt <= nowIso)
          .sort((a, b) => a.schedule.startAt.localeCompare(b.schedule.startAt))[0] || null
      );
    }
  };
}

async function getDb(): Promise<DbLike | null> {
  const { mongoUri, mongoDbName } = getBotConfig();
  if (!mongoUri) return null;
  try {
    if (!clientPromise) {
      clientPromise = importMongoClient().then((MongoClient) => new MongoClient(mongoUri).connect());
    }
    return (await clientPromise).db(mongoDbName);
  } catch {
    clientPromise = null;
    return null;
  }
}

async function collection<T extends DocumentLike>(name: string): Promise<CollectionLike<T> | null> {
  const db = await getDb();
  return db ? db.collection<T>(name) : null;
}

type DocumentLike = Record<string, unknown>;

const memoryStore = createMemoryStore();

export async function getBotStore() {
  const states = await collection<UserState & DocumentLike>("bot_user_states");
  if (!states) return memoryStore;

  const groups = await collection<BotGroup & DocumentLike>("bot_groups");
  const quizzes = await collection<Quiz & DocumentLike>("bot_quizzes");
  const sessions = await collection<LiveSession & DocumentLike>("bot_live_sessions");
  const importJobs = await collection<TestbookImportJob & DocumentLike>("bot_testbook_import_jobs");
  if (!groups || !quizzes || !sessions || !importJobs) return memoryStore;

  return {
    async getState(telegramId: number) {
      return states.findOne({ telegramId }, { projection: { _id: 0 } });
    },
    async setState(state: UserState) {
      await states.updateOne({ telegramId: state.telegramId }, { $set: state }, { upsert: true });
    },
    async clearState(telegramId: number) {
      await states.deleteOne({ telegramId });
    },
    async saveGroup(group: BotGroup) {
      await groups.updateOne({ chatId: group.chatId }, { $set: group }, { upsert: true });
    },
    async listGroups(ownerTelegramId: number) {
      return groups.find({ ownerTelegramId }, { projection: { _id: 0 } }).toArray();
    },
    async getGroup(chatId: number) {
      return groups.findOne({ chatId }, { projection: { _id: 0 } });
    },
    async removeGroup(ownerTelegramId: number, chatId: number) {
      await groups.deleteOne({ ownerTelegramId, chatId });
    },
    async saveQuiz(quiz: Quiz) {
      await quizzes.updateOne({ id: quiz.id }, { $set: quiz }, { upsert: true });
    },
    async findQuizByTitle(ownerTelegramId: number, title: string) {
      return quizzes.findOne(
        { ownerTelegramId, title: { $regex: escapeRegex(title.trim()), $options: "i" } },
        { projection: { _id: 0 } }
      );
    },
    async listQuizzes(ownerTelegramId: number) {
      return quizzes.find({ ownerTelegramId }, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
    },
    async getQuiz(quizId: string) {
      return quizzes.findOne({ id: quizId }, { projection: { _id: 0 } });
    },
    async saveLiveSession(session: LiveSession) {
      await sessions.updateOne({ id: session.id }, { $set: session }, { upsert: true });
    },
    async getLiveSession(sessionId: string) {
      return sessions.findOne({ id: sessionId }, { projection: { _id: 0 } });
    },
    async findActiveSessionByChat(chatId: number) {
      return sessions.findOne(
        { chatId, status: { $in: ["queued", "running", "paused"] } },
        { projection: { _id: 0 } }
      );
    },
    async findSessionByPollId(pollId: string) {
      const key = `pollMap.${pollId}`;
      return sessions.findOne({ [key]: { $exists: true } }, { projection: { _id: 0 } });
    },
    async saveImportJob(job: TestbookImportJob) {
      await importJobs.updateOne({ id: job.id }, { $set: job }, { upsert: true });
    },
    async getImportJob(jobId: string) {
      return importJobs.findOne({ id: jobId }, { projection: { _id: 0 } });
    },
    async listImportJobs(ownerTelegramId: number) {
      return importJobs
        .find({ ownerTelegramId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
    },
    async findNextRunnableImportJob(nowIso: string) {
      return importJobs.findOne(
        { status: "queued", "schedule.startAt": { $lte: nowIso } },
        { projection: { _id: 0 }, sort: { "schedule.startAt": 1 } }
      );
    }
  };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function importMongoClient(): Promise<new (uri: string) => { connect(): Promise<MongoClientLike> }> {
  const importer = new Function("specifier", "return import(specifier)") as (
    specifier: string
  ) => Promise<{ MongoClient: new (uri: string) => { connect(): Promise<MongoClientLike> } }>;
  const module = await importer("mongodb");
  return module.MongoClient;
}
