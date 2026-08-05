CREATE TABLE users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name VARCHAR NOT NULL,
    last_name VARCHAR NOT NULL,
    phone VARCHAR UNIQUE NOT NULL,
    email VARCHAR UNIQUE NOT NULL,
    role VARCHAR DEFAULT 'client',
    password VARCHAR NOT NULL,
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
-- monday to friday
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

CREATE TABLE pharmacy_photos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ph_id UUID REFERENCES pharmacies(ph_id),
    photo_url VARCHAR NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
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
    name VARCHAR NOT NULL,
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
    pr_id UUID REFERENCES products(pr_id),
    in_stock BOOLEAN DEFAULT FALSE,
    quantity INT DEFAULT 0 NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (ph_id, pr_id)
);

CREATE TABLE conversations(
    conv_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(user_id),
    ph_id UUID REFERENCES pharmacies(ph_id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE messages(
    ms_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conv_id UUID REFERENCES conversations(conv_id),
    sender_id UUID REFERENCES users(user_id),
    sender_role VARCHAR,
    msg TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE search_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(user_id),
    query_text VARCHAR NOT NULL,
    pr_id UUID REFERENCES products(pr_id),
    results_count INT,
    region VARCHAR,
    city VARCHAR,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==============================================================================
-- 0. SCHEMA FIX
-- ==============================================================================
-- Update the constraint so the database accepts weekends (0 to 6)
ALTER TABLE pharmacy_standard_hours DROP CONSTRAINT IF EXISTS pharmacy_standard_hours_day_of_week_check;
ALTER TABLE pharmacy_standard_hours ADD CHECK (day_of_week BETWEEN 0 AND 6);

-- ==============================================================================
-- 1. INSERT USERS (10 Rows: 5 Pharmacy Owners, 5 Clients)
-- ==============================================================================
INSERT INTO users (user_id, first_name, last_name, phone, email, role, password) VALUES
('00000000-0000-0000-0000-000000000001', 'Ahmed', 'Benali', '0600000001', 'ahmed@test.com', 'pharmacy', 'hashedpass1'),
('00000000-0000-0000-0000-000000000002', 'Fatima', 'Zahra', '0600000002', 'fatima@test.com', 'pharmacy', 'hashedpass2'),
('00000000-0000-0000-0000-000000000003', 'Youssef', 'Alaoui', '0600000003', 'youssef@test.com', 'pharmacy', 'hashedpass3'),
('00000000-0000-0000-0000-000000000004', 'Khadija', 'Idrissi', '0600000004', 'khadija@test.com', 'pharmacy', 'hashedpass4'),
('00000000-0000-0000-0000-000000000005', 'Omar', 'Mansour', '0600000005', 'omar@test.com', 'pharmacy', 'hashedpass5'),
('00000000-0000-0000-0000-000000000006', 'Sara', 'Tazi', '0600000006', 'sara@test.com', 'client', 'hashedpass6'),
('00000000-0000-0000-0000-000000000007', 'Mehdi', 'Berrada', '0600000007', 'mehdi@test.com', 'client', 'hashedpass7'),
('00000000-0000-0000-0000-000000000008', 'Amina', 'Chraibi', '0600000008', 'amina@test.com', 'client', 'hashedpass8'),
('00000000-0000-0000-0000-000000000009', 'Hassan', 'Fassi', '0600000009', 'hassan@test.com', 'client', 'hashedpass9'),
('00000000-0000-0000-0000-000000000010', 'Imane', 'Guessous', '0600000010', 'imane@test.com', 'client', 'hashedpass10');

-- ==============================================================================
-- 2. INSERT PHARMACIES (10 Rows)
-- ==============================================================================
INSERT INTO pharmacies (ph_id, inpe, rc, patente, name, phone, user_id, longitude, latitude, region, city) VALUES
('00000000-0000-0000-0000-000000001001', 'INPE101', 'RC101', 'PAT101', 'Pharmacie Centrale', '0500000001', '00000000-0000-0000-0000-000000000001', -7.5898, 33.5731, 'Casablanca-Settat', 'Casablanca'),
('00000000-0000-0000-0000-000000001002', 'INPE102', 'RC102', 'PAT102', 'Pharmacie Al Amal', '0500000002', '00000000-0000-0000-0000-000000000002', -6.8498, 34.0208, 'Rabat-Salé-Kénitra', 'Rabat'),
('00000000-0000-0000-0000-000000001003', 'INPE103', 'RC103', 'PAT103', 'Pharmacie Du Centre', '0500000003', '00000000-0000-0000-0000-000000000003', -8.0083, 31.6295, 'Marrakech-Safi', 'Marrakech'),
('00000000-0000-0000-0000-000000001004', 'INPE104', 'RC104', 'PAT104', 'Pharmacie Ibn Sina', '0500000004', '00000000-0000-0000-0000-000000000004', -5.8339, 35.7595, 'Tanger-Tétouan-Al Hoceïma', 'Tangier'),
('00000000-0000-0000-0000-000000001005', 'INPE105', 'RC105', 'PAT105', 'Pharmacie Atlas', '0500000005', '00000000-0000-0000-0000-000000000005', -5.0078, 34.0331, 'Fès-Meknès', 'Fes'),
('00000000-0000-0000-0000-000000001006', 'INPE106', 'RC106', 'PAT106', 'Pharmacie Pasteur', '0500000006', NULL, -7.5898, 33.5731, 'Casablanca-Settat', 'Casablanca'),
('00000000-0000-0000-0000-000000001007', 'INPE107', 'RC107', 'PAT107', 'Pharmacie Ennakhil', '0500000007', NULL, -6.8498, 34.0208, 'Rabat-Salé-Kénitra', 'Rabat'),
('00000000-0000-0000-0000-000000001008', 'INPE108', 'RC108', 'PAT108', 'Pharmacie Majd', '0500000008', NULL, -8.0083, 31.6295, 'Marrakech-Safi', 'Marrakech'),
('00000000-0000-0000-0000-000000001009', 'INPE109', 'RC109', 'PAT109', 'Pharmacie Al Andalous', '0500000009', NULL, -5.8339, 35.7595, 'Tanger-Tétouan-Al Hoceïma', 'Tangier'),
('00000000-0000-0000-0000-000000001010', 'INPE110', 'RC110', 'PAT110', 'Pharmacie Riad', '0500000010', NULL, -5.0078, 34.0331, 'Fès-Meknès', 'Fes');

-- ==============================================================================
-- 3. INSERT PHARMACY STANDARD HOURS (7 days for ALL 10 pharmacies = 70 Rows)
-- ==============================================================================
INSERT INTO pharmacy_standard_hours (ph_id, day_of_week, open_time, close_time)
SELECT 
    ph_id, 
    day_num, 
    '08:30:00'::TIME AS open_time, 
    '20:00:00'::TIME AS close_time
FROM pharmacies
CROSS JOIN (VALUES (0), (1), (2), (3), (4), (5), (6)) AS days(day_num);

-- ==============================================================================
-- 4. INSERT PHARMACY GUARDS (7 days for ALL 10 pharmacies = 70 Rows)
-- ==============================================================================
INSERT INTO pharmacy_guards (ph_id, guard_date, type)
SELECT 
    ph_id, 
    guard_date::DATE, 
    CASE 
        WHEN EXTRACT(ISODOW FROM guard_date::DATE) IN (6, 7) THEN '24_HEURES'::guard_type 
        WHEN EXTRACT(ISODOW FROM guard_date::DATE) IN (1, 3, 5) THEN 'NUIT'::guard_type 
        ELSE 'JOUR'::guard_type 
    END AS type
FROM pharmacies
CROSS JOIN (
    VALUES 
    ('2026-07-13'), ('2026-07-14'), ('2026-07-15'), 
    ('2026-07-16'), ('2026-07-17'), ('2026-07-18'), ('2026-07-19')
) AS dates(guard_date);

-- ==============================================================================
-- 5. INSERT PRODUCTS (10 Rows)
-- ==============================================================================
INSERT INTO products (pr_id, name, form, dosage, manufacturer, ppm_price, category) VALUES
('00000000-0000-0000-0000-000000002001', 'Doliprane', 'Tablet', '1000mg', 'Sanofi', 15.00, 'Analgesic'),
('00000000-0000-0000-0000-000000002002', 'Amoxicillin', 'Capsule', '500mg', 'Sothema', 45.50, 'Antibiotic'),
('00000000-0000-0000-0000-000000002003', 'Augmentin', 'Powder', '1g', 'GSK', 85.00, 'Antibiotic'),
('00000000-0000-0000-0000-000000002004', 'Aspegic', 'Powder', '1000mg', 'Sanofi', 25.00, 'Analgesic'),
('00000000-0000-0000-0000-000000002005', 'Smecta', 'Powder', '3g', 'Ipsen', 35.00, 'Gastrointestinal'),
('00000000-0000-0000-0000-000000002006', 'Spasfon', 'Tablet', '80mg', 'Teva', 28.00, 'Antispasmodic'),
('00000000-0000-0000-0000-000000002007', 'Zyrtec', 'Tablet', '10mg', 'UCB', 40.00, 'Antihistamine'),
('00000000-0000-0000-0000-000000002008', 'Voltaren', 'Gel', '1%', 'Novartis', 55.00, 'Anti-inflammatory'),
('00000000-0000-0000-0000-000000002009', 'Gaviscon', 'Syrup', '250ml', 'Reckitt', 32.00, 'Antacid'),
('00000000-0000-0000-0000-000000002010', 'Betadine', 'Solution', '10%', 'Sothema', 22.50, 'Antiseptic');

-- ==============================================================================
-- 6. INSERT LISTED PRODUCTS (30 Rows: Exactly 3 products per pharmacy)
-- ==============================================================================
INSERT INTO listed_products (ph_id, pr_id, in_stock, quantity) VALUES
-- Pharmacy 1
('00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000002001', TRUE, 50),
('00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000002002', TRUE, 30),
('00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000002003', FALSE, 0),
-- Pharmacy 2
('00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000002002', TRUE, 100),
('00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000002003', TRUE, 20),
('00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000002004', FALSE, 0),
-- Pharmacy 3
('00000000-0000-0000-0000-000000001003', '00000000-0000-0000-0000-000000002003', TRUE, 45),
('00000000-0000-0000-0000-000000001003', '00000000-0000-0000-0000-000000002004', TRUE, 15),
('00000000-0000-0000-0000-000000001003', '00000000-0000-0000-0000-000000002005', TRUE, 10),
-- Pharmacy 4
('00000000-0000-0000-0000-000000001004', '00000000-0000-0000-0000-000000002004', FALSE, 0),
('00000000-0000-0000-0000-000000001004', '00000000-0000-0000-0000-000000002005', TRUE, 80),
('00000000-0000-0000-0000-000000001004', '00000000-0000-0000-0000-000000002006', TRUE, 12),
-- Pharmacy 5
('00000000-0000-0000-0000-000000001005', '00000000-0000-0000-0000-000000002005', TRUE, 55),
('00000000-0000-0000-0000-000000001005', '00000000-0000-0000-0000-000000002006', TRUE, 40),
('00000000-0000-0000-0000-000000001005', '00000000-0000-0000-0000-000000002007', FALSE, 0),
-- Pharmacy 6
('00000000-0000-0000-0000-000000001006', '00000000-0000-0000-0000-000000002006', TRUE, 22),
('00000000-0000-0000-0000-000000001006', '00000000-0000-0000-0000-000000002007', TRUE, 33),
('00000000-0000-0000-0000-000000001006', '00000000-0000-0000-0000-000000002008', TRUE, 11),
-- Pharmacy 7
('00000000-0000-0000-0000-000000001007', '00000000-0000-0000-0000-000000002007', FALSE, 0),
('00000000-0000-0000-0000-000000001007', '00000000-0000-0000-0000-000000002008', TRUE, 60),
('00000000-0000-0000-0000-000000001007', '00000000-0000-0000-0000-000000002009', TRUE, 42),
-- Pharmacy 8
('00000000-0000-0000-0000-000000001008', '00000000-0000-0000-0000-000000002008', TRUE, 18),
('00000000-0000-0000-0000-000000001008', '00000000-0000-0000-0000-000000002009', FALSE, 0),
('00000000-0000-0000-0000-000000001008', '00000000-0000-0000-0000-000000002010', TRUE, 25),
-- Pharmacy 9
('00000000-0000-0000-0000-000000001009', '00000000-0000-0000-0000-000000002009', TRUE, 5),
('00000000-0000-0000-0000-000000001009', '00000000-0000-0000-0000-000000002010', TRUE, 70),
('00000000-0000-0000-0000-000000001009', '00000000-0000-0000-0000-000000002001', TRUE, 14),
-- Pharmacy 10
('00000000-0000-0000-0000-000000001010', '00000000-0000-0000-0000-000000002010', FALSE, 0),
('00000000-0000-0000-0000-000000001010', '00000000-0000-0000-0000-000000002001', TRUE, 90),
('00000000-0000-0000-0000-000000001010', '00000000-0000-0000-0000-000000002002', TRUE, 20);

-- ==============================================================================
-- 7. INSERT CONVERSATIONS (10 Rows: Clients connecting with Pharmacies)
-- ==============================================================================
INSERT INTO conversations (conv_id, user_id, ph_id) VALUES
('00000000-0000-0000-0000-000000003001', '00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000001001'),
('00000000-0000-0000-0000-000000003002', '00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000001001'),
('00000000-0000-0000-0000-000000003003', '00000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000001002'),
('00000000-0000-0000-0000-000000003004', '00000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000001002'),
('00000000-0000-0000-0000-000000003005', '00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000001003'),
('00000000-0000-0000-0000-000000003006', '00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000001004'),
('00000000-0000-0000-0000-000000003007', '00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000001005'),
('00000000-0000-0000-0000-000000003008', '00000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000001006'),
('00000000-0000-0000-0000-000000003009', '00000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000001007'),
('00000000-0000-0000-0000-000000003010', '00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000001008');

-- ==============================================================================
-- 8. INSERT MESSAGES (10 Rows)
-- ==============================================================================
INSERT INTO messages (ms_id, conv_id, sender_id, sender_role, msg, is_read) VALUES
('00000000-0000-0000-0000-000000004001', '00000000-0000-0000-0000-000000003001', '00000000-0000-0000-0000-000000000006', 'client', 'Do you have Doliprane 1000mg?', FALSE),
('00000000-0000-0000-0000-000000004002', '00000000-0000-0000-0000-000000003001', '00000000-0000-0000-0000-000000000001', 'pharmacy', 'Yes, we have 50 in stock.', TRUE),
('00000000-0000-0000-0000-000000004003', '00000000-0000-0000-0000-000000003002', '00000000-0000-0000-0000-000000000007', 'client', 'Hello, what time do you close?', TRUE),
('00000000-0000-0000-0000-000000004004', '00000000-0000-0000-0000-000000003003', '00000000-0000-0000-0000-000000000008', 'client', 'Is Aspegic available?', FALSE),
('00000000-0000-0000-0000-000000004005', '00000000-0000-0000-0000-000000003004', '00000000-0000-0000-0000-000000000009', 'client', 'Can you deliver to the city center?', FALSE),
('00000000-0000-0000-0000-000000004006', '00000000-0000-0000-0000-000000003005', '00000000-0000-0000-0000-000000000010', 'client', 'I have a prescription for Amoxicillin.', FALSE),
('00000000-0000-0000-0000-000000004007', '00000000-0000-0000-0000-000000003006', '00000000-0000-0000-0000-000000000006', 'client', 'Do you have baby formula?', TRUE),
('00000000-0000-0000-0000-000000004008', '00000000-0000-0000-0000-000000003007', '00000000-0000-0000-0000-000000000007', 'client', 'Are you on guard duty tonight?', FALSE),
('00000000-0000-0000-0000-000000004009', '00000000-0000-0000-0000-000000003008', '00000000-0000-0000-0000-000000000008', 'client', 'How much is Voltaren gel?', TRUE),
('00000000-0000-0000-0000-000000004010', '00000000-0000-0000-0000-000000003009', '00000000-0000-0000-0000-000000000009', 'client', 'Thank you for your help.', TRUE);