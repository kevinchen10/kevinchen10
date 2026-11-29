-- Ingest can stop and continue: one row per page, crop and reading.
alter table pages drop constraint pages_flag_check;
alter table pages add constraint pages_flag_check
  check (flag in ('ok','missing_qr','duplicate','bad_alignment','wrong_test','wrong_version','duplicate_student','ignored'));
alter table pages add constraint pages_batch_index_key unique (batch_id, page_index);
alter table crops add constraint crops_page_box_key unique (page_id, template_box_id);
alter table readings add constraint readings_crop_reader_key unique (crop_id, reader);
-- When a job took the batch. A batch stuck in processing can be retried after 30 minutes.
alter table batches add column claimed_at timestamptz null;
