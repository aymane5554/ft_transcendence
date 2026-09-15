CREATE TABLE temporary_users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name VARCHAR NOT NULL,
    last_name VARCHAR NOT NULL,
    email VARCHAR UNIQUE NOT NULL
);

CREATE TYPE Role AS ENUM ('client', 'pharmacy', 'admin');

CREATE TABLE users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name VARCHAR NOT NULL,
    last_name VARCHAR NOT NULL,
    phone VARCHAR NOT NULL,
    email VARCHAR UNIQUE NOT NULL,
    role Role DEFAULT 'client' NOT NULL,
    enable_2fa BOOLEAN DEFAULT false,
    code_2fa VARCHAR,
    password VARCHAR,
    reset_token VARCHAR UNIQUE,
    reset_token_expire_time TIMESTAMPTZ,
    access_token_version INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE pharmacies (
    ph_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    inpe VARCHAR UNIQUE,
    rc VARCHAR UNIQUE,
    patente VARCHAR,
    name VARCHAR NOT NULL,
    phone VARCHAR NOT NULL,
    user_id UUID REFERENCES users(user_id) UNIQUE,
    longitude NUMERIC(9,6),
    latitude NUMERIC(9,6),
    region VARCHAR,
    city VARCHAR,
    views INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE pharmacy_standard_hours (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ph_id UUID REFERENCES pharmacies(ph_id),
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
    ph_id UUID REFERENCES pharmacies(ph_id),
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
    amm_number BIGINT,
    ppm_price DECIMAL(10, 2) NOT NULL,
    tableau VARCHAR(1),
    is_reimbursable BOOLEAN DEFAULT FALSE,
    code_tarif_reference VARCHAR,
    base_remboursement DECIMAL(10, 2),
    verified BOOLEAN DEFAULT false,
    category VARCHAR
);

CREATE TABLE listed_products(
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ph_id UUID REFERENCES pharmacies(ph_id),
    pr_id UUID REFERENCES products(pr_id) ON DELETE CASCADE,
    in_stock BOOLEAN DEFAULT FALSE,
    quantity INT DEFAULT 0 NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (ph_id, pr_id)
);

CREATE TABLE conversations(
    conv_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(user_id),
    ph_id UUID REFERENCES users(user_id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE messages(
    ms_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conv_id UUID REFERENCES conversations(conv_id),
    sender_id UUID REFERENCES users(user_id),
    receiver_id UUID REFERENCES users(user_id),
    sender_role VARCHAR,
    msg TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE blacklisted_tokens(
    token_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    token VARCHAR NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX indexed_blacklisted_tokens ON blacklisted_tokens(token);




WITH new_user AS (
    INSERT INTO users (first_name, last_name, phone, email, role, password)
    VALUES (
        'John', 'Doe', '0612345678',
        'Hidetaka_Miyazaki@gmail.com',
        'pharmacy',
        '$2b$10$6Se6krp1yxkxv57.sq0ZxOBQbJMjbQ0oSwe1Ys4/p79sSfnCuRdgG'
    )
    RETURNING user_id
),
new_pharmacy AS (
    INSERT INTO pharmacies (inpe, rc, patente, name, phone, user_id, longitude, latitude, region, city)
    SELECT
        'INPE-00123',
        'RC-45678',
        'PAT-2026-001',
        'Pharmacie Al Amal',
        '0523456789',
        user_id,
        -6.911200,
        32.298600,
        'Beni Mellal-Khenifra',
        'Khouribga'
    FROM new_user
    RETURNING ph_id
),
new_hours AS (
    INSERT INTO pharmacy_standard_hours (ph_id, day_of_week, morning_open, morning_close, evening_open, evening_close)
    SELECT ph_id, d.day_of_week, '08:30', '12:30', '14:30', '19:00'
    FROM new_pharmacy
    CROSS JOIN (VALUES (0), (1), (2), (3), (4)) AS d(day_of_week)
    RETURNING id
),
new_guards AS (
    INSERT INTO pharmacy_guards (ph_id, guard_date, type)
    SELECT ph_id, g.guard_date, g.type::guard_type
    FROM new_pharmacy
    CROSS JOIN (VALUES
        (CURRENT_DATE + 3,  'JOUR'),
        (CURRENT_DATE + 10, 'NUIT'),
        (CURRENT_DATE + 17, '24_HEURES')
    ) AS g(guard_date, type)
    RETURNING id
)
SELECT
    (SELECT user_id FROM new_user)     AS user_id,
    (SELECT ph_id  FROM new_pharmacy)  AS ph_id;