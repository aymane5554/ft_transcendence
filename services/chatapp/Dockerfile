FROM python:3.12-slim

# pin to a real uv version
COPY --from=ghcr.io/astral-sh/uv:0.12 /uv /uvx /bin/

ENV UV_COMPILE_BYTECODE=1 \
    UV_PYTHON_DOWNLOADS=never \
    PATH="/app/.venv/bin:$PATH"

WORKDIR /app

COPY pyproject.toml uv.lock ./

RUN uv sync --locked --no-dev

COPY . .

EXPOSE 9000

WORKDIR ./src

ENTRYPOINT ["uvicorn", "chat:app", "--host", "0.0.0.0", "--port", "9000"]