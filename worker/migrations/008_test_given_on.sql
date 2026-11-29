-- The date the teacher gave the test. The dashboard uses it first for the order of tests.
alter table tests add column given_on date null;
