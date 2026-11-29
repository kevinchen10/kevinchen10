-- When the gradebook CSV was first downloaded. Null until then.
alter table tests add column exported_at timestamptz null;
