import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdminClient } from "@/lib/supabase";

const rowSchema = z.object({
  question_en: z.string().min(1),
  question_hi: z.string().min(1),
  option_a_en: z.string().min(1),
  option_a_hi: z.string().min(1),
  option_b_en: z.string().min(1),
  option_b_hi: z.string().min(1),
  option_c_en: z.string().min(1),
  option_c_hi: z.string().min(1),
  option_d_en: z.string().min(1),
  option_d_hi: z.string().min(1),
  option_e_en: z.string().optional(),
  option_e_hi: z.string().optional(),
  correct_option: z.string().min(1),
  explanation_en: z.string().optional(),
  explanation_hi: z.string().optional(),
  subject: z.string().optional(),
  chapter: z.string().optional(),
  difficulty: z.string().optional(),
  options_count: z.string().optional(),
  source_row: z.string().optional(),
  set_number: z.string().optional(),
  test_title: z.string().optional()
});

const requestSchema = z.object({
  source: z.string(),
  setSize: z.number().optional(),
  testPrefix: z.string().optional(),
  rows: z.array(rowSchema).min(1)
});

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid question payload." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({
      success: true,
      dryRun: true,
      message: `${parsed.data.rows.length} valid rows received. Supabase env missing, so this is a dry run.`
    });
  }

  const rows = parsed.data.rows.map((row) => ({
    question_en: row.question_en,
    question_hi: row.question_hi,
    option_a_en: row.option_a_en,
    option_a_hi: row.option_a_hi,
    option_b_en: row.option_b_en,
    option_b_hi: row.option_b_hi,
    option_c_en: row.option_c_en,
    option_c_hi: row.option_c_hi,
    option_d_en: row.option_d_en,
    option_d_hi: row.option_d_hi,
    option_e_en: row.option_e_en || null,
    option_e_hi: row.option_e_hi || null,
    correct_option: row.correct_option.toUpperCase(),
    explanation_en: row.explanation_en || null,
    explanation_hi: row.explanation_hi || null,
    subject: row.subject || null,
    chapter: row.chapter || null,
    difficulty: row.difficulty || null,
    options_count: Number(row.options_count || (row.option_e_en || row.option_e_hi ? 5 : 4)),
    source_row: row.source_row ? Number(row.source_row) : null,
    import_set_number: row.set_number ? Number(row.set_number) : null,
    import_set_title: row.test_title || null,
    source: parsed.data.source,
  }));

  const { error } = await supabase.from("questions").insert(rows);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, message: `${rows.length} questions imported.` });
}
