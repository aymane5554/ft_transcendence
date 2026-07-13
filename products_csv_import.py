import csv
import os
import psycopg2
from psycopg2 import extras
from dotenv import load_dotenv

load_dotenv()

# --- Update these with your PostgreSQL credentials ---
DB_HOST = "localhost"
DB_PORT = "5432"
DB_NAME = os.getenv('POSTGRES_DB');
DB_USER = os.getenv('POSTGRES_USER')
DB_PASS = os.getenv('POSTGRES_PASSWORD')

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

    products_to_insert = []
    print("Reading and parsing CSV file...")

    # 1. Read and parse the CSV
    with open('./ref-des-medicaments-cnops-2014.csv', mode='r', encoding='utf-8') as file:
        reader = csv.DictReader(file)
        
        for row in reader:
            # Safely combine dosage and unit
            dosage_str = None
            if row.get('DOSAGE1') and row.get('UNITE_DOSAGE1'):
                dosage_str = f"{row['DOSAGE1'].strip()} {row['UNITE_DOSAGE1'].strip()}"

            # Safely parse numeric values
            amm_number = int(row['CODE'].strip()) if row.get('CODE') else None
            ppm_price = float(row['PPV'].strip()) if row.get('PPV') else 0.0
            base_remboursement = float(row['PRIX_BR'].strip()) if row.get('PRIX_BR') else None
            
            # Determine if reimbursable (Anything that isn't '0%')
            is_reimbursable = False
            if row.get('TAUX_REMBOURSEMENT') and row['TAUX_REMBOURSEMENT'].strip() != '0%':
                is_reimbursable = True

            # 2. Map data to a tuple matching the database columns
            name = row.get('NOM', '').strip()
            
            if name: # Only add if the product actually has a name
                product = (
                    name,                                    # name
                    row.get('FORME', '').strip() or None,    # form
                    dosage_str,                              # dosage
                    None,                                    # manufacturer (not in CSV)
                    amm_number,                              # amm_number
                    ppm_price,                               # ppm_price
                    None,                                    # tableau (not in CSV)
                    is_reimbursable,                         # is_reimbursable
                    None,                                    # code_tarif_reference
                    base_remboursement,                      # base_remboursement
                    True,                                    # verified
                    row.get('DCI1', '').strip() or None      # category
                )
                products_to_insert.append(product)

    print(f"Successfully parsed {len(products_to_insert)} products. Inserting into database...")

    # 3. Insert into the database
    # We use ON CONFLICT (name) DO NOTHING to safely ignore duplicates
    insert_query = """
        INSERT INTO products (
            name, form, dosage, manufacturer, amm_number, 
            ppm_price, tableau, is_reimbursable, code_tarif_reference, 
            base_remboursement, verified, category
        ) VALUES %s
        ON CONFLICT (name) DO NOTHING;
    """

    try:
        # extras.execute_values is the fastest way to bulk insert in Python
        extras.execute_values(
            cur,
            insert_query,
            products_to_insert,
            page_size=1000 # Inserts 1000 rows at a time
        )
        conn.commit()
        print("Success! Products have been inserted.")
    except Exception as e:
        print("Error inserting products:", e)
        conn.rollback()
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    main()