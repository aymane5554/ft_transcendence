CREATE TABLE files (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    sender_id TEXT NOT NULL,
    receiver_id TEXT,
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    file_type TEXT NOT NULL, -- profile, product, message or pharmacy
    media_type TEXT NOT NULL, -- image, video, audio or document
    created_at DATETIME DEFAULT (CURRENT_TIMESTAMP)
);