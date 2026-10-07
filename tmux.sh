#!/bin/bash

SESSION_NAME="ft_transcendence"
TARGET_DIR="$PWD"
FRONTEND_DIR="$TARGET_DIR/frontend/"

tmux has-session -t "$SESSION_NAME" 2>/dev/null

if [ $? != 0 ]; then
  tmux new-session -d -s "$SESSION_NAME" -n "main" -c "$TARGET_DIR"
  tmux send-keys -t "$SESSION_NAME":0 "docker compose up -d" C-m

  tmux new-window -t "$SESSION_NAME":1 -n "frontend" -c "$FRONTEND_DIR"
  tmux send-keys -t "$SESSION_NAME":1 "npm run dev" C-m
  
  tmux select-window -t "$SESSION_NAME":0
fi

tmux attach-session -t "$SESSION_NAME"

