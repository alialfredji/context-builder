.PHONY: test lint gen run

test:
	python3 -m unittest discover -s tests

lint:
	ruff check .

gen:
	python3 tools/gen_models.py openapi/parcel-api.json app/generated/models.py
	ruff format app/generated/models.py

run:
	python3 -m app.main
