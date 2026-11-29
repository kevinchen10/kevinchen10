-- "resolved" = closed because the data now answers it, not because the teacher answered.
alter table clarifications drop constraint clarifications_status_check;
alter table clarifications add constraint clarifications_status_check
  check (status in ('open','answered','resolved'));
