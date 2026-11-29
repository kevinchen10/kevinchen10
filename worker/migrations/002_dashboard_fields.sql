-- Fields for the owner dashboard. No logic uses them yet.
alter table rubric_parts add column kind text null check (kind in ('reasoning','execution'));
-- absent = no scan for that student. This is not the same as a blank answer.
alter table copies add column absent boolean not null default false;
alter table questions add column flagged boolean not null default false;
-- Points below the target that still count as "developing".
alter table classes add column developing_band_pct numeric null;
