-- A clarification keeps its scope, the rubric part it asks about, and when it was made.
alter table clarifications add column scope text not null default 'teacher'
  check (scope in ('question','test','subject','teacher'));
alter table clarifications add column part_id uuid references rubric_parts(id) on delete cascade;
alter table clarifications add column created_at timestamptz not null default clock_timestamp();
