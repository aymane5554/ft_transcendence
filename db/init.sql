CREATE TABLE temporary_users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name VARCHAR NOT NULL,
    last_name VARCHAR,
    email VARCHAR UNIQUE NOT NULL
);

CREATE TYPE Role AS ENUM ('client', 'pharmacy', 'admin', 'superadmin');

CREATE TABLE users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name VARCHAR NOT NULL,
    last_name VARCHAR NOT NULL,
    phone VARCHAR NOT NULL,
    email VARCHAR UNIQUE NOT NULL,
    city VARCHAR NOT NULL,
    region VARCHAR NOT NULL,
    role Role DEFAULT 'client' NOT NULL,
    enable_2fa BOOLEAN DEFAULT false,
    code_2fa VARCHAR,
    delete_at TIMESTAMPTZ,
    deleted_by_admin BOOLEAN DEFAULT false,
    password VARCHAR,
    reset_token VARCHAR UNIQUE,
    reset_token_expire_time TIMESTAMPTZ,
    avatar_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO users (first_name, last_name, role, phone, email, city, region, password)
VALUES (
    'Pharm',
    'Info',
    'superadmin',
    '0633333333',
    'pharminfo.contact@gmail.com',
    'Souss-Massa',
    'Agadir',
    '$2a$12$gKCX4AUg4b5Llrm5bsyCreKabrrbWyDfLPeBhaywRJc.yEUbJPfjG'
);

CREATE TYPE file_type AS ENUM ('profile', 'product', 'message', 'document', 'pharmacy');

CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
    receiver_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
    title TEXT NOT NULL DEFAULT 'untitled',
    extension TEXT NOT NULL DEFAULT '',
    file_size INTEGER NOT NULL,
    file_type file_type NOT NULL,
    media_type TEXT NOT NULL, -- mime_type of file
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users
ADD CONSTRAINT users_avatar_id_fkey
FOREIGN KEY (avatar_id) REFERENCES files(id) ON DELETE SET NULL;

CREATE TABLE orphan_files(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path TEXT NOT NULL
);

CREATE TYPE Status AS ENUM ('pending', 'accepted', 'rejected');

CREATE TABLE pharmacies (
    ph_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    inpe VARCHAR UNIQUE,
    rc VARCHAR UNIQUE,
    patente VARCHAR,
    name VARCHAR NOT NULL,
    phone VARCHAR NOT NULL,
    user_id UUID UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
    longitude NUMERIC(9,6),
    latitude NUMERIC(9,6),
    region VARCHAR,
    city VARCHAR,
    views INTEGER DEFAULT 0 NOT NULL,
    ph_avatar_id UUID REFERENCES files(id) ON DELETE SET NULL,
    status Status DEFAULT 'pending' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE pharmacy_standard_hours (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ph_id UUID REFERENCES pharmacies(ph_id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 4),
    morning_open TIME,
    morning_close TIME,
    evening_open TIME,
    evening_close TIME,
    UNIQUE(ph_id, day_of_week)
);

CREATE TYPE guard_type AS ENUM ('JOUR', 'NUIT', '24_HEURES');

CREATE TABLE pharmacy_guards (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ph_id UUID REFERENCES pharmacies(ph_id) ON DELETE CASCADE,
    guard_date DATE NOT NULL, 
    type guard_type NOT NULL,
    UNIQUE(ph_id, guard_date)
);

CREATE TABLE products (
    pr_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR NOT NULL UNIQUE,
    form VARCHAR,
    dosage VARCHAR,
    manufacturer VARCHAR,
    amm_number VARCHAR,
    ppm_price DECIMAL(10, 2) NOT NULL,
    tableau VARCHAR(1),
    is_reimbursable BOOLEAN DEFAULT FALSE,
    taux_remboursement DECIMAL(5, 2),
    code_tarif_reference VARCHAR,
    base_remboursement DECIMAL(10, 2),
    verified BOOLEAN DEFAULT false,
    category VARCHAR
);

CREATE TABLE listed_products(
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ph_id UUID REFERENCES pharmacies(ph_id) ON DELETE CASCADE NOT NULL,
    pr_id UUID REFERENCES products(pr_id) ON DELETE CASCADE NOT NULL,
    in_stock BOOLEAN DEFAULT FALSE,
    quantity INT DEFAULT 0 NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (ph_id, pr_id)
);

CREATE TABLE conversations(
    conv_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    ph_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TYPE MessageType AS ENUM ('chat', 'image', 'audio', 'application', 'delete_request');

CREATE TABLE messages(
    ms_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conv_id UUID REFERENCES conversations(conv_id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    sender_role VARCHAR,
    msg TEXT NOT NULL,
    title VARCHAR,
    msg_type MessageType DEFAULT 'chat',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE blacklisted_tokens(
    token_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    token VARCHAR NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE product_watchers (
    id      UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    lpr_id   UUID NOT NULL REFERENCES listed_products(id) ON DELETE CASCADE,
    UNIQUE (user_id, lpr_id)
);

CREATE TABLE notifications (
    id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id    UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    message    TEXT NOT NULL,
    lpr_id      UUID REFERENCES listed_products(id) ON DELETE SET NULL,
    is_read    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE PublicApi_clients(
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    full_name VARCHAR NOT NULL,
    token VARCHAR NOT NULL UNIQUE,
    email VARCHAR NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE users_storage (
    user_id UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    storage_used BIGINT DEFAULT 0
);

