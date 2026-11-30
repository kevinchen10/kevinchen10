# The Python used for worker/.venv. On a Mac with Homebrew: make setup PYTHON=python3.13
PYTHON ?= python3

.PHONY: setup db migrate test demo dev e2e

setup:
	$(PYTHON) -m venv worker/.venv
	worker/.venv/bin/pip install -q -e "worker[dev]"

db:
	bash scripts/dev_db.sh

migrate:
	cd worker && .venv/bin/python -m gradeapp.db.migrate

test:
	bash scripts/test.sh

demo:
	cd worker && TASKS_EAGER=1 READER_MODE=fake .venv/bin/python -m gradeapp.devtools.demo

# Redis, API on 8000, Celery worker with beat (-B: the daily scan clean-up) and the web app on 3000.
# Ctrl+C stops all four. Run `npm install` in web/ once before the first `make dev`.
dev:
	@trap 'kill 0' INT TERM EXIT; \
	(redis-cli ping >/dev/null 2>&1 || redis-server --daemonize yes >/dev/null); \
	(cd worker && .venv/bin/uvicorn gradeapp.api.app:create_app --factory --port 8000 --reload) & \
	(cd worker && mkdir -p data && .venv/bin/celery -A gradeapp.tasks.app.celery worker -B -s data/celerybeat-schedule --loglevel=info) & \
	(cd web && npm run dev) & \
	wait

# Browser tests: the full Playwright suite at 1280x800 and 390x844. It starts the API (port 8000,
# fake readers) and the web app (port 3000) if they are not running. The demo flow seeds its own
# teacher, so it takes several minutes.
e2e:
	cd web && npm run e2e
