-- Base schema. Every teacher-owned table has row-level security.

create schema if not exists app;

-- To move to Supabase, change only this function (return auth.uid()).
create or replace function app.current_teacher_id() returns uuid
  language sql stable
  as $$ select nullif(current_setting('app.teacher_id', true), '')::uuid $$;

grant usage on schema app to gradeapp_app;
grant usage on schema public to gradeapp_app;
grant execute on function app.current_teacher_id() to gradeapp_app;

create table teachers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  display_name text not null default '',
  scan_retention_days int not null default 90 check (scan_retention_days >= 0),
  created_at timestamptz not null default now()
);

create table classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  name text not null,
  subject text not null,
  meets_target_pct numeric check (meets_target_pct between 0 and 100),
  created_at timestamptz not null default now()
);

create table roster (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  student_code text not null,
  name text not null,
  external_id text,
  unique (class_id, student_code)
);

create table skills (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  name text not null,
  unique (teacher_id, name)
);

create table tests (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  title text not null,
  version int not null default 1,
  status text not null default 'draft'
    check (status in ('draft','printed','key_review','ready','grading','approved')),
  source_pdf_file text,
  master_pdf_file text,
  page_count int,
  extra_copies_count int not null default 0,
  created_at timestamptz not null default now()
);

create table questions (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  test_id uuid not null references tests(id) on delete cascade,
  label text not null,
  group_label text,
  position int not null default 0,
  type text not null check (type in ('mc','computational')),
  points numeric not null default 1,
  correct_answer text,
  correct_unit text,
  expected_steps jsonb not null default '[]',
  teacher_notes text,
  teacher_edited boolean not null default false,
  comparable_question_id uuid references questions(id) on delete set null
);

create table template_boxes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  test_id uuid not null references tests(id) on delete cascade,
  page int not null check (page >= 1),
  box_type text not null check (box_type in ('mc','final','work')),
  x0 double precision not null,
  y0 double precision not null,
  x1 double precision not null,
  y1 double precision not null,
  question_id uuid references questions(id) on delete cascade,
  choice_count int not null default 5
);

create table copies (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  test_id uuid not null references tests(id) on delete cascade,
  student_code text,
  copy_code text not null unique,
  is_key boolean not null default false
);

create table rubric_parts (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  name text not null,
  points numeric not null,
  skill_id uuid references skills(id) on delete set null,
  position int not null default 0
);

create table rules (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  scope text not null check (scope in ('question','test','subject','teacher')),
  scope_ref text,
  kind text not null,
  fields jsonb,
  rule_text text,
  source_example jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table clarifications (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  test_id uuid not null references tests(id) on delete cascade,
  question_id uuid references questions(id) on delete cascade,
  topic text not null,
  prompt_text text not null,
  status text not null default 'open' check (status in ('open','answered')),
  rule_id uuid references rules(id) on delete set null
);

create table batches (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  test_id uuid not null references tests(id) on delete cascade,
  kind text not null default 'students' check (kind in ('key','students')),
  upload_file text,
  status text not null default 'uploaded',
  counts jsonb not null default '{}',
  uses_batch_api boolean not null default false,
  created_at timestamptz not null default now()
);

create table pages (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  batch_id uuid not null references batches(id) on delete cascade,
  page_index int not null,
  scan_image_file text,
  qr_data text,
  copy_id uuid references copies(id) on delete set null,
  page_number int,
  alignment_error_px double precision,
  markers_found int,
  flag text not null default 'ok'
    check (flag in ('ok','missing_qr','duplicate','bad_alignment','wrong_test','wrong_version','duplicate_student'))
);

create table crops (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  page_id uuid not null references pages(id) on delete cascade,
  template_box_id uuid not null references template_boxes(id) on delete cascade,
  image_file text
);

create table readings (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  crop_id uuid not null references crops(id) on delete cascade,
  reader text not null
    check (reader in ('mathpix','claude','cv_bubbles') or reader like 'fake\_%'),
  result text,
  raw_response jsonb
);

create table answers (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  copy_id uuid not null references copies(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  status text not null default 'read'
    check (status in ('blank','read','reading_check','checked')),
  final_latex text,
  standard_form text,
  group_id uuid,
  bubble_letter text,
  work_blank boolean not null default false,
  unique (copy_id, question_id)
);

create table answer_groups (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  standard_form_key text not null,
  is_correct boolean,
  size int not null default 0
);
alter table answers add foreign key (group_id) references answer_groups(id) on delete set null;

create table grading_runs (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  answer_id uuid not null references answers(id) on delete cascade,
  run_number int not null check (run_number between 1 and 3),
  points_by_part jsonb not null default '{}',
  error_label_suggestion text,
  error_step text
);

create table scores (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  answer_id uuid not null references answers(id) on delete cascade,
  rubric_part_id uuid not null references rubric_parts(id) on delete cascade,
  points numeric not null,
  source text not null check (source in ('auto','confirmed','teacher')),
  decision_kind text,
  state text not null default 'proposed' check (state in ('proposed','needs_teacher','final')),
  unique (answer_id, rubric_part_id)
);

create table error_labels (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  group_id uuid not null references answer_groups(id) on delete cascade,
  label text not null
);

create table decisions (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  answer_id uuid references answers(id) on delete cascade,
  kind text not null,
  proposal jsonb,
  final_value jsonb,
  agreed boolean not null,
  created_at timestamptz not null default now()
);

create table gate_state (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  kind text not null,
  state text not null default 'review' check (state in ('review','auto','demoted')),
  decisions_count int not null default 0,
  agreed_count int not null default 0,
  spot_history jsonb not null default '[]',
  demoted_reason text,
  unique (teacher_id, kind)
);

create table audit_log (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  actor text not null,
  what text not null,
  answer_id uuid,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);

create table review_items (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default app.current_teacher_id() references teachers(id) on delete cascade,
  test_id uuid not null references tests(id) on delete cascade,
  answer_id uuid not null references answers(id) on delete cascade,
  reason text not null
    check (reason in ('reading_check','mc_conflict','run_disagreement','no_rule','review_state','spot_check')),
  status text not null default 'open' check (status in ('open','done'))
);

-- Row-level security on every teacher-owned table.
do $$
declare t text;
begin
  for t in
    select table_name from information_schema.columns
    where table_schema = 'public' and column_name = 'teacher_id'
  loop
    execute format('create index on %I (teacher_id)', t);
    execute format('alter table %I enable row level security', t);
    execute format(
      'create policy teacher_isolation on %I using (teacher_id = app.current_teacher_id()) with check (teacher_id = app.current_teacher_id())',
      t);
    execute format('grant select, insert, update, delete on %I to gradeapp_app', t);
  end loop;
end $$;

-- A teacher sees and edits only their own account row. Only the owner role inserts teachers.
alter table teachers enable row level security;
create policy own_account on teachers using (id = app.current_teacher_id())
  with check (id = app.current_teacher_id());
grant select, update on teachers to gradeapp_app;
