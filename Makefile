.PHONY: setup db migrate test demo dev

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

# Redis, API on 8000, Celery worker and the web app on 3000. Ctrl+C stops all four.
dev:
	@trap 'kill 0' INT TERM EXIT; \
	(redis-cli ping >/dev/null 2>&1 || redis-server --daemonize yes >/dev/null); \
	(cd worker && .venv/bin/uvicorn gradeapp.api.app:create_app --factory --port 8000 --reload) & \
	(cd worker && .venv/bin/celery -A gradeapp.tasks.app.celery worker --loglevel=info) & \
	(cd web && npm run dev) & \
	wait
