create extension if not exists "uuid-ossp";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists exams (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  title text not null,
  type text not null check (type in ('batch', 'course', 'test_series', 'test', 'notes', 'free_quiz', 'practice_set')),
  exam_id uuid references exams(id) on delete set null,
  access_type text not null default 'free' check (access_type in ('free', 'login_required', 'paid')),
  price_inr integer not null default 0,
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists enrollments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  payment_id text,
  status text not null default 'active' check (status in ('active', 'expired', 'refunded')),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists questions (
  id uuid primary key default uuid_generate_v4(),
  exam_id uuid references exams(id) on delete set null,
  subject text,
  chapter text,
  topic text,
  difficulty text,
  question_en text not null,
  question_hi text not null,
  option_a_en text not null,
  option_a_hi text not null,
  option_b_en text not null,
  option_b_hi text not null,
  option_c_en text not null,
  option_c_hi text not null,
  option_d_en text not null,
  option_d_hi text not null,
  option_e_en text,
  option_e_hi text,
  options_count integer not null default 4 check (options_count in (4, 5)),
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D', 'E', '1', '2', '3', '4', '5')),
  explanation_en text,
  explanation_hi text,
  source_row integer,
  import_set_number integer,
  import_set_title text,
  source text,
  created_at timestamptz not null default now()
);

create table if not exists tests (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  title text not null,
  duration_minutes integer not null default 60,
  marks_per_question numeric not null default 1,
  negative_marks numeric not null default 0,
  default_language text not null default 'en',
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists test_questions (
  test_id uuid references tests(id) on delete cascade,
  question_id uuid references questions(id) on delete cascade,
  position integer not null,
  primary key (test_id, question_id)
);

create table if not exists attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_id uuid not null references tests(id) on delete cascade,
  score numeric not null default 0,
  answers jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now()
);

alter table profiles enable row level security;
alter table products enable row level security;
alter table enrollments enable row level security;
alter table questions enable row level security;
alter table tests enable row level security;
alter table attempts enable row level security;

create policy "public can read published products" on products for select using (is_published = true);
create policy "students read own enrollments" on enrollments for select using (auth.uid() = user_id);
create policy "students read own attempts" on attempts for select using (auth.uid() = user_id);
create policy "students create own attempts" on attempts for insert with check (auth.uid() = user_id);
