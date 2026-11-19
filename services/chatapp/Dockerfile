FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY chat.py config.py dependencies.py models.py schema.py ./

EXPOSE 9000

ENTRYPOINT ["uvicorn", "chat:app", "--host", "0.0.0.0", "--port", "9000"]
