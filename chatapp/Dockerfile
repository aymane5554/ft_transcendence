FROM python:3.12-slim

WORKDIR /app

RUN pip install --no-cache-dir fastapi[standard] uvicorn[standard] SQLAlchemy asyncpg pydantic dotenv pyjwt[crypto]

COPY ./backend .

EXPOSE 9000

ENTRYPOINT ["uvicorn", "chat:app", "--host", "0.0.0.0", "--port", "9000"]
