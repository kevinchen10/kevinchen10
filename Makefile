.PHONY: setup db migrate test

setup:
	python3 -m venv worker/.venv
	worker/.venv/bin/pip install -q -e "worker[dev]"

db:
	bash scripts/dev_db.sh

migrate:
	cd worker && .venv/bin/python -m gradeapp.db.migrate

test:
	cd worker && .venv/bin/pytest -q
