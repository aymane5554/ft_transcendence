CREATE TABLE users (
    user_id UUID PRIMARY KEY,
    first_name VARCHAR NOT NULL,
    last_name VARCHAR NOT NULL,
    phone VARCHAR NULL,
    email VARCHAR UNIQUE NOT NULL,
    reset_token VARCHAR UNIQUE,
    token_expire_time TIMESTAMPTZ,
    role VARCHAR DEFAULT 'client',
    password VARCHAR NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE pharmacies (
    ph_id UUID PRIMARY KEY,
    name VARCHAR NOT NULL,
    phone VARCHAR NOT NULL,
    user_id UUID REFERENCES users(user_id) UNIQUE,
    longitude NUMERIC(9,6),
    latitude NUMERIC(9,6),
    views INTEGER
);

CREATE TABLE pharmacies_hours (
    id UUID PRIMARY KEY,
    ph_id UUID REFERENCES pharmacies(ph_id),
    day_of_week INTEGER NOT NULL,
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,
    on_duty BOOLEAN DEFAULT FALSE
);

CREATE TABLE products (
    pr_id UUID PRIMARY KEY,
    name VARCHAR NOT NULL UNIQUE,
    form VARCHAR,
    dosage VARCHAR,
    manufacturer VARCHAR,
    amm_number BIGINT,
    ppm_price DECIMAL(10, 2) NOT NULL,
    tableau VARCHAR(1),
    is_reimbursable BOOLEAN DEFAULT FALSE,
    code_tarif_reference VARCHAR,
    base_remboursement DECIMAL,
    category VARCHAR
);

CREATE TABLE listed_products(
    id UUID PRIMARY KEY,
    ph_id UUID REFERENCES pharmacies(ph_id),
    pr_id UUID REFERENCES products(pr_id),
    in_stock BOOLEAN DEFAULT FALSE,
    quantity INT DEFAULT 0
);

CREATE TABLE conversations(
    conv_id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(user_id),
    ph_id UUID REFERENCES pharmacies(ph_id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE messages(
    ms_id UUID PRIMARY KEY,
    conv_id UUID REFERENCES conversations(conv_id),
    sender_id UUID NOT NULL,
    sender_role VARCHAR,
    msg TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE blacklisted_tokens(
    token_id UUID PRIMARY KEY NOT NULL,
    token VARCHAR NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX indexed_blacklisted_tokens ON blacklisted_tokens(token);
