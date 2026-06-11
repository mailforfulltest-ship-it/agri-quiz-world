# Agri Learning Point Setup

This project is designed for a free-first setup.

## Free Stack

- Frontend and API routes: Vercel Hobby
- Auth, PostgreSQL and storage: Supabase Free
- Videos: YouTube unlisted embeds
- Security/DNS if domain is added later: Cloudflare Free
- Notifications: Telegram Bot
- Payments: Razorpay checkout and server-side signature verification

## Environment

Copy `.env.example` to `.env.local` for local development.

Do not commit real secrets. Razorpay secret, Supabase service role key and Telegram bot token must stay server-side.

## Question Upload Columns

CSV, Excel and Google Sheet imports are smart. A fixed format is not mandatory. The importer first detects the header row, then maps common column names for question, options, correct answer, explanation, subject and chapter.

Best format when you can control the sheet:

```csv
question_en,question_hi,option_a_en,option_a_hi,option_b_en,option_b_hi,option_c_en,option_c_hi,option_d_en,option_d_hi,option_e_en,option_e_hi,correct_option,explanation_en,explanation_hi
```

Four-option and five-option questions are supported. Explanation is optional. If only one language is present, the importer temporarily uses the same text for both languages so the row can be reviewed and imported.

When you provide an image of your current sheet format, the importer aliases can be adjusted to match that format.

Large sheets can be split into test sets by selecting 50, 100, or 200 questions per test. Imported rows receive `import_set_title` values like `Test No 1`, `Test No 2`.

## Supabase

Run `supabase/schema.sql` in the Supabase SQL editor. Then mark your own profile as admin:

```sql
update profiles set role = 'admin' where id = '<your-user-id>';
```

## Razorpay

Payment flow:

1. Create an order in `/api/payments/razorpay/order`.
2. Open Razorpay checkout on the frontend.
3. Send payment id, order id and signature to `/api/payments/razorpay/verify`.
4. Server verifies the signature and creates enrollment.

## Google Sheets

For zero-cost import, set the sheet to "Anyone with link can view". The admin panel converts the Google Sheet link to a CSV export URL.

## Local Run

If your system `node`/`npm` is unavailable, install Node.js LTS first or use the bundled Codex Node path for direct scripts. Normal local workflow:

```powershell
npm install
npm run dev
```
