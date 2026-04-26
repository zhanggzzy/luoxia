FROM python:3.12-slim

WORKDIR /app
COPY backend/ /app/

RUN pip install --no-cache-dir -e ".[dev]"

EXPOSE 8000
