BEGIN;

CREATE UNLOGGED TABLE products_staging (
    code TEXT, nom TEXT, dci1 TEXT, dosage1 TEXT, unite_dosage1 TEXT,
    forme TEXT, presentation TEXT, ppv TEXT, ph TEXT, prix_br TEXT,
    princeps_generique TEXT, taux_remboursement TEXT
);

COPY products_staging
FROM '/seed/medicaments.csv'
WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

INSERT INTO products
    (name, form, dosage, amm_number, ppm_price,
     is_reimbursable, base_remboursement, category)
SELECT DISTINCT ON (name)
    name, form, dosage, amm_number, price, reimbursable, base_br, category
FROM (
    SELECT
        trim(nom) AS name,
        NULLIF(trim(forme), '') AS form,
        NULLIF(concat_ws(' ',
            NULLIF(trim(dosage1), ''),
            NULLIF(NULLIF(trim(unite_dosage1), ''), 'NA')), '') AS dosage,
        trim(code) AS amm_number,
        -- PPV is sometimes 0; fall back to PH, then PRIX_BR
        COALESCE(NULLIF(NULLIF(trim(ppv), '')::numeric, 0),
                 NULLIF(NULLIF(trim(ph), '')::numeric, 0),
                 NULLIF(NULLIF(trim(prix_br), '')::numeric, 0),
                 0) AS price,
        COALESCE(NULLIF(replace(trim(taux_remboursement), '%', ''), '')::numeric, 0) > 0
            AS reimbursable,
        NULLIF(NULLIF(trim(prix_br), '')::numeric, 0) AS base_br,
        NULLIF(trim(dci1), '') AS category
    FROM products_staging
    WHERE NULLIF(trim(nom), '') IS NOT NULL
) s
ORDER BY name, amm_number
ON CONFLICT (name) DO NOTHING;

DROP TABLE products_staging;

COMMIT;