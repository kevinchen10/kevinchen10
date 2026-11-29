.PHONY: setup db migrate test demo

setup:
	python3 -m venv worker/.venv
	worker/.venv/bin/pip install -q -e "worker[dev]"

db:
	bash scripts/dev_db.sh

migrate:
	cd worker && .venv/bin/python -m gradeapp.db.migrate

test:
	bash scripts/test.sh

demo:
	cd worker && TASKS_EAGER=1 READER_MODE=fake .venv/bin/python -m gradeapp.devtools.demo
