CREATE DATABASE upload_db;

\connect upload_db

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id TEXT NOT NULL,
    receiver_id TEXT,
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    file_type TEXT NOT NULL, -- profile, product, message or pharmacy
    media_type TEXT NOT NULL, -- image, video, audio or document
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
