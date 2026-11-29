-- Grading: keys that stop duplicate rows when a job runs twice.
alter table grading_runs add constraint grading_runs_answer_run_key unique (answer_id, run_number);
alter table answer_groups add constraint answer_groups_question_key unique (question_id, standard_form_key);
alter table error_labels add constraint error_labels_group_key unique (group_id);
-- One open review item for each answer and reason.
create unique index review_items_open_key on review_items (answer_id, reason) where status = 'open';
-- The teacher can type or pick the final answer of a crop.
alter table readings drop constraint readings_reader_check;
alter table readings add constraint readings_reader_check
  check (reader in ('mathpix', 'claude', 'cv_bubbles', 'teacher') or reader like 'fake\_%');
-- Batch status is free text (no CHECK). Grading adds the values 'grading' and 'graded'.
