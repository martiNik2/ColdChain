FROM python:3.14.4-slim

WORKDIR /backend

COPY requirements.txt .
RUN python -m pip install --no-cache-dir -r requirements.txt

COPY data/ ./data/
COPY main.py ./main.py

CMD ["fastapi","run","main.py","--host","0.0.0.0","--port","8000"]