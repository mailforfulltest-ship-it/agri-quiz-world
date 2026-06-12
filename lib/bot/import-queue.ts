import { importTestbookQuiz } from "./testbook";
import type { TestbookImportJob } from "./types";
import type { getBotStore } from "./store";

type BotStore = Awaited<ReturnType<typeof getBotStore>>;

export function createTestbookImportJob(input: {
  ownerTelegramId: number;
  exam: string;
  section: string;
  requestedCount: number;
  startAt: Date;
}): TestbookImportJob {
  const now = new Date().toISOString();
  return {
    id: `tbjob_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    ownerTelegramId: input.ownerTelegramId,
    exam: input.exam,
    section: input.section,
    requestedCount: Math.max(1, Math.min(input.requestedCount, 100)),
    importedCount: 0,
    status: "queued",
    schedule: {
      startAt: input.startAt.toISOString(),
      minIntervalMinutes: 8,
      maxPerRun: 1
    },
    sourceMode: "authorized_export",
    createdAt: now,
    updatedAt: now
  };
}

export async function processDueImportJob(store: BotStore) {
  const job = await store.findNextRunnableImportJob(new Date().toISOString());
  if (!job) return null;
  if (job.importedCount >= job.requestedCount) {
    const completed = { ...job, status: "completed" as const, updatedAt: new Date().toISOString() };
    await store.saveImportJob(completed);
    return completed;
  }

  const running = { ...job, status: "running" as const, updatedAt: new Date().toISOString() };
  await store.saveImportJob(running);

  try {
    const nextNumber = running.importedCount + 1;
    const quiz = await importTestbookQuiz({
      ownerTelegramId: running.ownerTelegramId,
      exam: running.exam,
      testName: `${running.section} Test ${nextNumber}`
    });
    await store.saveQuiz(quiz);

    const importedCount = running.importedCount + 1;
    const done = importedCount >= running.requestedCount;
    const updated = {
      ...running,
      importedCount,
      status: done ? ("completed" as const) : ("queued" as const),
      schedule: {
        ...running.schedule,
        startAt: new Date(Date.now() + running.schedule.minIntervalMinutes * 60 * 1000).toISOString()
      },
      updatedAt: new Date().toISOString()
    };
    await store.saveImportJob(updated);
    return updated;
  } catch (error) {
    const failed = {
      ...running,
      status: "paused" as const,
      lastError: error instanceof Error ? error.message : "Import failed",
      schedule: {
        ...running.schedule,
        startAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
      },
      updatedAt: new Date().toISOString()
    };
    await store.saveImportJob(failed);
    return failed;
  }
}

export function formatImportJob(job: TestbookImportJob) {
  return [
    `<b>${job.exam} - ${job.section}</b>`,
    `ID: <code>${job.id}</code>`,
    `Status: ${job.status}`,
    `Progress: ${job.importedCount}/${job.requestedCount}`,
    `Next run: ${new Date(job.schedule.startAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
    `Interval: ${job.schedule.minIntervalMinutes} minutes`,
    job.lastError ? `Last error: ${job.lastError}` : ""
  ]
    .filter(Boolean)
    .join("\n");
}

export function parseScheduleChoice(value: string) {
  const normalized = value.trim().toLowerCase();
  if (normalized.includes("11") || normalized.includes("night") || normalized.includes("pm")) {
    const now = new Date();
    const start = new Date(now);
    start.setHours(23, 0, 0, 0);
    if (start <= now) start.setDate(start.getDate() + 1);
    return start;
  }
  if (normalized.includes("now") || normalized.includes("abhi")) {
    return new Date();
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}
