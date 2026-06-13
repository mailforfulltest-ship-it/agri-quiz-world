# Professional Telegram Quiz Bot Setup

This document describes the current bot architecture and the next production steps.

## Core Flow

### Group Setup

1. Add the bot to a Telegram group.
2. Make the bot an admin.
3. Copy the group chat ID.
4. In bot DM, send `/addgroup -1001234567890`.
5. Reply with the exam/category name.
6. The group is saved in MongoDB and appears in `/mygroups`.

### Start Saved Test Live

1. Send `/starttest`.
2. Reply with the test or paper name.
3. Select the target group.
4. Select timer before starting.
5. Bot sends timed Telegram quiz polls to the selected group.
6. After completion it sends HTML and PDF exports.

### Testbook Section

1. Send `/testbook`.
2. Reply with exam name.
3. Reply with Testbook test name.
4. Choose source:
   - Paste copied authorized test content
   - Create AI/draft test
   - Save empty shell
5. Bot asks:
   - Live Test
   - Same Testbook Format
   - Save to Question Bank
6. Live Test asks for group and timer.
7. Same Testbook Format sends playable HTML and PDF exports.

The current `lib/bot/testbook.ts` parser supports pasted/copied MCQ text. This avoids depending on an official API. Use only content you are authorized to access.

### AI Generator

1. Send `/ai`, `/fullpaper`, or `/subjectpaper`.
2. Reply with exam name.
3. Reply with subject/topic or `full`.
4. Reply with question count.
5. Bot generates a draft quiz through Gemini first, then OpenRouter fallback.
6. Draft is saved for admin review before production use.

## Environment Variables

Set these in `.env.local` for local testing and in Render environment variables for production:

```env
NEXT_PUBLIC_APP_URL=
TELEGRAM_BOT_TOKEN=
ADMIN_IDS=
WEBHOOK_SECRET=
MONGO_URI=
MONGO_DB_NAME=agri_learning_point_bot
GEMINI_API_KEYS=
OPENROUTER_API_KEY=
NVIDIA_API_KEY=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

## Telegram Webhook

After deploying to Render, set Telegram webhook:

```bash
curl -X POST "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://YOUR_RENDER_URL/api/telegram/webhook","secret_token":"YOUR_WEBHOOK_SECRET","allowed_updates":["message","callback_query","poll_answer"]}'
```

## Current Commands

- `/start`
- `/help`
- `/addgroup`
- `/mygroups`
- `/removegroup`
- `/testbook`
- `/testbookqueue`
- `/importstatus`
- `/runimport`
- `/pauseimport`
- `/resumeimport`
- `/cancelimport`
- `/starttest`
- `/ai`
- `/fullpaper`
- `/subjectpaper`
- `/mystore`
- `/html`
- `/pdf`
- `/settings`
- `/groupsettings`
- `/cancel`

## Safe Testbook Queue

Use `/testbookqueue` for large batches such as 25 English tests, 25 Reasoning tests, and 10 full-length tests.

The queue stores jobs with:

- exam
- section
- requested test count
- imported count
- status
- next run time
- minimum interval between runs

Commands:

```text
/testbookqueue
/importstatus
/runimport
/pauseimport job_id
/resumeimport job_id
/cancelimport job_id
```

For automation, call:

```text
POST /api/bot/import-tick
Authorization: Bearer WEBHOOK_SECRET
```

This endpoint processes only one due import job tick at a time. It is intentionally conservative for stability and compliance. It does not bypass paywalls, CAPTCHA, login protections, or platform security restrictions.

## Next Hardening Tasks

- Poll answer webhook scoring and true final leaderboard.
- Queue-backed live test scheduler instead of process timers.
- Admin review/edit screen for AI and imported questions.
- Duplicate question detection.
- Testbook production importer through a compliant source.
- Razorpay paid quiz unlock flow.
- Group-specific settings editor.
