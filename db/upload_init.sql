CREATE DATABASE upload_db;

\connect upload_db

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users_strorage (
    user_id UUID PRIMARY KEY,
    storage_used BIGINT DEFAULT 0
);

CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id TEXT NOT NULL,
    receiver_id TEXT,
    title TEXT NOT NULL DEFAULT 'untitled',
    extension TEXT NOT NULL DEFAULT '',
    file_size INTEGER NOT NULL,
    file_type TEXT NOT NULL, -- profile, product, message or pharmacy
    media_type TEXT NOT NULL, -- mime_type of the file
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
