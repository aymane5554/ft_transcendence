import csv
import os
import random
from datetime import date, timedelta

import psycopg2
from psycopg2 import extras
from dotenv import load_dotenv

load_dotenv()

DB_HOST = "localhost"
DB_PORT = "5432"
DB_NAME = os.getenv("POSTGRES_DB")
DB_USER = os.getenv("POSTGRES_USER")
DB_PASS = os.getenv("POSTGRES_PASSWORD")


# ---------------------------------------------------------
# PHARMACIES
# ---------------------------------------------------------

PHARMACIES = [
    (
        "INPE001",
        "RC001",
        "PAT001",
        "Pharmacie Al Amal",
        "0523000001",
        -6.9063,
        32.8811,
        "Beni Mellal-Khenifra",
        "Khouribga",
        120,
    ),
    (
        "INPE002",
        "RC002",
        "PAT002",
        "Pharmacie Centrale",
        "0523000002",
        -6.9120,
        32.8830,
        "Beni Mellal-Khenifra",
        "Khouribga",
        85,
    ),
    (
        "INPE003",
        "RC003",
        "PAT003",
        "Pharmacie Ibn Sina",
        "0523000003",
        -6.9085,
        32.8860,
        "Beni Mellal-Khenifra",
        "Khouribga",
        210,
    ),
    (
        "INPE004",
        "RC004",
        "PAT004",
        "Pharmacie Al Wifaq",
        "0523000004",
        -6.9145,
        32.8795,
        "Beni Mellal-Khenifra",
        "Khouribga",
        65,
    ),
    (
        "INPE005",
        "RC005",
        "PAT005",
        "Pharmacie Errahma",
        "0523000005",
        -6.9015,
        32.8845,
        "Beni Mellal-Khenifra",
        "Khouribga",
        145,
    ),
    (
        "INPE006",
        "RC006",
        "PAT006",
        "Pharmacie Al Yassamine",
        "0523000006",
        -6.8980,
        32.8870,
        "Beni Mellal-Khenifra",
        "Khouribga",
        95,
    ),
    (
        "INPE007",
        "RC007",
        "PAT007",
        "Pharmacie Al Bassma",
        "0523000007",
        -6.9170,
        32.8850,
        "Beni Mellal-Khenifra",
        "Khouribga",
        180,
    ),
    (
        "INPE008",
        "RC008",
        "PAT008",
        "Pharmacie An Nour",
        "0523000008",
        -6.9040,
        32.8765,
        "Beni Mellal-Khenifra",
        "Khouribga",
        70,
    ),
    (
        "INPE009",
        "RC009",
        "PAT009",
        "Pharmacie Al Hayat",
        "0523000009",
        -6.9190,
        32.8815,
        "Beni Mellal-Khenifra",
        "Khouribga",
        230,
    ),
    (
        "INPE010",
        "RC010",
        "PAT010",
        "Pharmacie Al Shifa",
        "0523000010",
        -6.8955,
        32.8790,
        "Beni Mellal-Khenifra",
        "Khouribga",
        110,
    ),
]


def main():

    print("Connecting to the database...")

    try:
        conn = psycopg2.connect(
            host=DB_HOST,
            port=DB_PORT,
            dbname=DB_NAME,
            user=DB_USER,
            password=DB_PASS
        )

        cur = conn.cursor()

    except Exception as e:
        print(f"Failed to connect to database: {e}")
        return


    # =====================================================
    # 1. IMPORT PRODUCTS FROM CSV
    # =====================================================

    products_to_insert = []

    print("Reading and parsing CSV file...")

    with open(
        "./ref-des-medicaments-cnops-2014.csv",
        mode="r",
        encoding="utf-8"
    ) as file:

        reader = csv.DictReader(file)

        for row in reader:

            # -----------------------------
            # Dosage
            # -----------------------------

            dosage_str = None

            if row.get("DOSAGE1") and row.get("UNITE_DOSAGE1"):
                dosage_str = (
                    f"{row['DOSAGE1'].strip()} "
                    f"{row['UNITE_DOSAGE1'].strip()}"
                )


            # -----------------------------
            # Numeric values
            # -----------------------------

            # CODE in CSV = amm_number
            amm_number = (
                int(row["CODE"].strip())
                if row.get("CODE") and row["CODE"].strip()
                else None
            )

            ppm_price = (
                float(
                    row["PPV"]
                    .strip()
                    .replace(",", ".")
                )
                if row.get("PPV") and row["PPV"].strip()
                else 0.0
            )

            base_remboursement = (
                float(
                    row["PRIX_BR"]
                    .strip()
                    .replace(",", ".")
                )
                if row.get("PRIX_BR") and row["PRIX_BR"].strip()
                else None
            )

            # -----------------------------
            # Taux remboursement
            # -----------------------------

            taux_remboursement = None

            if (
                row.get("TAUX_REMBOURSEMENT")
                and row["TAUX_REMBOURSEMENT"].strip()
            ):

                taux = row["TAUX_REMBOURSEMENT"].strip()

                # Remove %
                taux = taux.replace("%", "")

                # Support both 70.5 and 70,5
                taux = taux.replace(",", ".")

                try:
                    taux_remboursement = float(taux.strip())

                except ValueError:
                    print(
                        "Invalid TAUX_REMBOURSEMENT:",
                        row["TAUX_REMBOURSEMENT"]
                    )

                    taux_remboursement = None


            # -----------------------------
            # Reimbursable
            # -----------------------------

            is_reimbursable = (
                taux_remboursement is not None
                and taux_remboursement > 0
            )


            # -----------------------------
            # Product name
            # -----------------------------

            name = row.get("NOM", "").strip()

            if name:

                product = (
                    name,
                    row.get("FORME", "").strip() or None,
                    dosage_str,
                    None,                       # manufacturer
                    amm_number,                 # CODE
                    ppm_price,
                    None,                       # tableau
                    is_reimbursable,
                    None,                       # code_tarif_reference
                    base_remboursement,
                    taux_remboursement,
                    True,                       # verified
                    row.get("DCI1", "").strip() or None
                )

                products_to_insert.append(product)


    print(
        f"Successfully parsed "
        f"{len(products_to_insert)} products."
    )


    # =====================================================
    # 2. INSERT PRODUCTS
    # =====================================================

    insert_query = """
        INSERT INTO products (
            name,
            form,
            dosage,
            manufacturer,
            amm_number,
            ppm_price,
            tableau,
            is_reimbursable,
            code_tarif_reference,
            base_remboursement,
            taux_remboursement,
            verified,
            category
        )
        VALUES %s
        ON CONFLICT (name) DO NOTHING;
    """


    try:

        extras.execute_values(
            cur,
            insert_query,
            products_to_insert,
            page_size=1000
        )

        conn.commit()

        print("Products inserted successfully.")

    except Exception as e:

        print("Error inserting products:", e)

        conn.rollback()

        cur.close()
        conn.close()

        return


    # =====================================================
    # 3. CREATE PHARMACIES
    # =====================================================

    print("Creating pharmacies...")

    pharmacy_query = """
        INSERT INTO pharmacies (
            inpe,
            rc,
            patente,
            name,
            phone,
            longitude,
            latitude,
            region,
            city,
            views,
            status
        )
        VALUES %s
        ON CONFLICT (inpe) DO NOTHING;
    """


    try:

        extras.execute_values(
            cur,
            pharmacy_query,
            [
                (
                    inpe,
                    rc,
                    patente,
                    name,
                    phone,
                    longitude,
                    latitude,
                    region,
                    city,
                    views,
                    "accepted",
                )
                for (
                    inpe,
                    rc,
                    patente,
                    name,
                    phone,
                    longitude,
                    latitude,
                    region,
                    city,
                    views,
                ) in PHARMACIES
            ]
        )

        conn.commit()

        print(
            f"{len(PHARMACIES)} pharmacies created."
        )

    except Exception as e:

        print("Error creating pharmacies:", e)

        conn.rollback()


    # =====================================================
    # 4. GET PHARMACIES
    # =====================================================

    cur.execute("""
        SELECT ph_id, name
        FROM pharmacies
        WHERE inpe LIKE 'INPE%'
        ORDER BY inpe;
    """)

    pharmacies = cur.fetchall()

    print(
        f"Found {len(pharmacies)} pharmacies."
    )


    # =====================================================
    # 5. GET ALL PRODUCTS
    # =====================================================

    cur.execute("""
        SELECT pr_id, name
        FROM products
        ORDER BY name;
    """)

    products = cur.fetchall()

    print(
        f"Found {len(products)} products."
    )


    if not products:

        print("No products found.")

        cur.close()
        conn.close()

        return


    # =====================================================
    # 6. CREATE LISTED PRODUCTS
    # =====================================================

    print("Creating pharmacy product listings...")

    listed_products = []


    for ph_id, pharmacy_name in pharmacies:

        # Make a copy so every pharmacy gets
        # a different random selection.

        pharmacy_products = products.copy()

        random.shuffle(pharmacy_products)


        # Each pharmacy gets between 60% and 90%
        # of all available products.

        percentage = random.uniform(0.60, 0.90)

        number_of_products = max(
            1,
            int(len(products) * percentage)
        )


        selected_products = pharmacy_products[
            :number_of_products
        ]


        for pr_id, product_name in selected_products:

            # Most products are in stock,
            # but some are unavailable.

            in_stock = random.random() < 0.85


            if in_stock:

                quantity = random.randint(1, 100)

            else:

                quantity = 0


            listed_products.append(
                (
                    ph_id,
                    pr_id,
                    in_stock,
                    quantity
                )
            )


        print(
            f"{pharmacy_name}: "
            f"{len(selected_products)} products"
        )


    # =====================================================
    # 7. INSERT LISTED PRODUCTS
    # =====================================================

    listed_products_query = """
        INSERT INTO listed_products (
            ph_id,
            pr_id,
            in_stock,
            quantity
        )
        VALUES %s
        ON CONFLICT (ph_id, pr_id) DO NOTHING;
    """


    try:

        extras.execute_values(
            cur,
            listed_products_query,
            listed_products,
            page_size=1000
        )

        conn.commit()

        print(
            f"Created {len(listed_products)} "
            f"pharmacy/product listings."
        )

    except Exception as e:

        print(
            "Error inserting listed products:",
            e
        )

        conn.rollback()


    # =====================================================
    # 8. CREATE STANDARD OPENING HOURS
    # =====================================================

    print("Creating pharmacy opening hours...")

    standard_hours = []


    for ph_id, pharmacy_name in pharmacies:

        # 0 = Monday
        # 1 = Tuesday
        # 2 = Wednesday
        # 3 = Thursday
        # 4 = Friday

        for day in range(5):

            standard_hours.append(
                (
                    ph_id,
                    day,
                    "09:00",
                    "13:00",
                    "15:00",
                    "20:00"
                )
            )


    hours_query = """
        INSERT INTO pharmacy_standard_hours (
            ph_id,
            day_of_week,
            morning_open,
            morning_close,
            evening_open,
            evening_close
        )
        VALUES %s
        ON CONFLICT (ph_id, day_of_week) DO NOTHING;
    """


    try:

        extras.execute_values(
            cur,
            hours_query,
            standard_hours
        )

        conn.commit()

        print(
            f"Created {len(standard_hours)} "
            f"opening-hour records."
        )

    except Exception as e:

        print(
            "Error creating opening hours:",
            e
        )

        conn.rollback()


    # =====================================================
    # 9. CREATE GUARD DAYS
    # =====================================================

    print("Creating pharmacy guard days...")

    guard_types = [
        "JOUR",
        "NUIT",
        "24_HEURES"
    ]

    guards = []

    today = date.today()


    for index, (ph_id, pharmacy_name) in enumerate(pharmacies):

        guard_date = today + timedelta(
            days=index + 1
        )

        guard_type = guard_types[
            index % len(guard_types)
        ]

        guards.append(
            (
                ph_id,
                guard_date,
                guard_type
            )
        )


    guards_query = """
        INSERT INTO pharmacy_guards (
            ph_id,
            guard_date,
            type
        )
        VALUES %s
        ON CONFLICT (ph_id, guard_date) DO NOTHING;
    """


    try:

        extras.execute_values(
            cur,
            guards_query,
            guards
        )

        conn.commit()

        print(
            f"Created {len(guards)} guard days."
        )

    except Exception as e:

        print(
            "Error creating guard days:",
            e
        )

        conn.rollback()


    # =====================================================
    # DONE
    # =====================================================

    print("")
    print("================================")
    print("DATABASE SEED COMPLETED")
    print("================================")

    cur.close()
    conn.close()


if __name__ == "__main__":
    main()