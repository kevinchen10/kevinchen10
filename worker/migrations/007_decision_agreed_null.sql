-- A run disagreement or a letter set by the teacher has no proposal, so no agreement value.
alter table decisions alter column agreed drop not null;
