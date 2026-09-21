#!/bin/bash

SESSION_NAME="ft_transcendence"
TARGET_DIR="$PWD"
BACKEND_DIR="$TARGET_DIR/chatapp/backend"
FRONTEND_DIR="$TARGET_DIR/chatapp/frontend/chatapp"

tmux has-session -t "$SESSION_NAME" 2>/dev/null

if [ $? != 0 ]; then
  tmux new-session -d -s "$SESSION_NAME" -n "main" -c "$TARGET_DIR"
    tmux send-keys -t "$SESSION_NAME":0 "docker compose up -d db upload" C-m

  
  tmux new-window -t "$SESSION_NAME":1 -n "backend" -c "$BACKEND_DIR"
  tmux send-keys -t "$SESSION_NAME":1 "source .venv/bin/activate && uvicorn --port 8080 --host 0.0.0.0 chat:app --reload" C-m
  
  tmux new-window -t "$SESSION_NAME":2 -n "frontend" -c "$FRONTEND_DIR"
  tmux send-keys -t "$SESSION_NAME":2 "npm run dev" C-m
  
  tmux select-window -t "$SESSION_NAME":0
fi

tmux attach-session -t "$SESSION_NAME"

