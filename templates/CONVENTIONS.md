<!-- CONVENTIONS.md: example Aider conventions (Python service). Aider does NOT auto-load this; load it with `aider --read CONVENTIONS.md` or `read:` in .aider.conf.yml. Guide: https://store.frankfor.you/guides/aider-conventions-examples.html -->

# Conventions

## Stack
- Python 3.12, FastAPI, SQLAlchemy 2.x, pytest. Dependencies managed with uv; do not edit pyproject.toml dependencies without asking.

## Style
- Type hints on all public functions. No `Any` unless commented why.
- Format and lint with ruff; do not hand-format.
- Use pathlib, not os.path. Use f-strings.
- Raise specific exceptions; never use bare `except:`.

## Structure
- Route handlers in app/routes/, business logic in app/services/, DB access only in app/repos/.
- Handlers stay thin: validate, call a service, return a response model.

## Tests
- Every behavior change gets a pytest test in tests/ mirroring the app/ path.
- Prefer real objects and a test database over mocks. Mock only network calls.

## Boundaries
- Never edit files under migrations/ that are already committed; add a new migration.
- Do not add new dependencies, rename public endpoints, or change response shapes without asking.
