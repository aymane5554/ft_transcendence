import random
import time
import requests
from faker import Faker

fake = Faker()

REGISTER_URL = "http://localhost:4000/auth/register"
LOOKUP_URL = "http://localhost:4500/admin/users"
PHARMACIES_URL = "http://localhost:4500/admin/pharmacies"
PRODUCTS_URL = "http://localhost:4500/admin/products"

TOTAL_USERS = 50
ROLES = ["client", "pharmacy"]

first_names = ["Taoufiq", "Imad", "Oussama", "Omar", "Youssef", "Amine", "Mehdi", "Karim", "Ali", "Fatima", "Sara", "Meryem", "Nadia", "Salma", "Yasmine", "charaf"]
last_names = ["Regragui", "El Arouji", "Alami", "Bennani", "Tazi", "Chraibi", "El Fassi", "Mansouri", "Idrissi", "Amrani", "toujana"]

MOROCCO_REGIONS = {
    "Tanger-Tétouan-Al Hoceïma": ["Tanger", "Tétouan", "Al Hoceïma", "Larache", "Chefchaouen", "Ksar El Kébir", "Fnideq", "M'diq"],
    "Oriental": ["Oujda", "Nador", "Berkane", "Taourirt", "Jerada", "Ahfir", "Saïdia", "Driouch"],
    "Fès-Meknès": ["Fès", "Meknès", "Taza", "Séfrou", "Ifrane", "Azrou", "El Hajeb", "Boulemane"],
    "Rabat-Salé-Kénitra": ["Rabat", "Salé", "Kénitra", "Skhirat", "Témara", "Khémisset", "Sidi Kacem", "Sidi Slimane"],
    "Béni Mellal-Khénifra": ["Béni Mellal", "Khénifra", "Khouribga", "Fquih Ben Salah", "Azilal", "Kasba Tadla"],
    "Casablanca-Settat": ["Casablanca", "Settat", "Mohammedia", "Berrechid", "El Jadida", "Benslimane", "Sidi Bennour"],
    "Marrakech-Safi": ["Marrakech", "Safi", "Essaouira", "El Kelaâ des Sraghna", "Chichaoua", "Youssoufia"],
    "Drâa-Tafilalet": ["Errachidia", "Ouarzazate", "Zagora", "Tinghir", "Midelt"],
    "Souss-Massa": ["Agadir", "Taroudant", "Tiznit", "Inezgane", "Aït Melloul", "Oulad Teïma"],
    "Guelmim-Oued Noun": ["Guelmim", "Tan-Tan", "Sidi Ifni", "Assa"],
    "Laâyoune-Sakia El Hamra": [ "Laâyoune", "Boujdour", "Tarfaya", "Es-Semara"],
    "Dakhla-Oued Ed-Dahab": ["Dakhla", "Aousserd"]
}

TOTAL_PRODUCTS = 50

PRODUCT_NAMES = ["Doliprane", "Efferalgan", "Amoxil", "Augmentin", "Spasfon", "Ventoline", "Voltarene", "Smecta", "Clamoxyl", "Aerius", "Maxilase", "Toplexil"]
FORMS = ["Comprimé", "Gélule", "Sirop", "Solution injectable", "Suppositoire", "Pommade", "Sachet"]
DOSAGES = ["100 mg", "250 mg", "500 mg", "1 g", "125 mg/5 ml", "10 mg"]
MANUFACTURERS = ["Sothema", "Cooper Pharma", "Pharma 5", "Laprophan", "Marphyl", "Sanofi Maroc"]
CATEGORIES = ["Antibiotique", "Antalgique", "Anti-inflammatoire", "Antihistaminique", "Antispasmodique", "Digestif", "Respiratoire"]

registered = 0
pharmacies_created = 0
failed = 0

def get_user_id_by_email(email):
    try:
        res = requests.get(LOOKUP_URL, params={"search": email, "page": "1", "orderby": "desc"}, timeout=10)
        if res.status_code == 200:
            data = res.json()
            users = data.get("users", [])
            if users:
                return users[0].get("user_id")
            print(f"   ⚠️ no user found for {email}")
        else:
            data = res.json()
            print(f"   ⚠️ couldn't find user_id for {email}, for {data}")
    except requests.RequestException:
        pass
    return None

def create_pharmacy(user_id, owner_last_name):
    region = random.choice(list(MOROCCO_REGIONS.keys()))
    city = random.choice(MOROCCO_REGIONS[region])

    payload = {
        "name": f"Pharmacie {owner_last_name}",
        "phone": f"05{random.randint(10000000, 99999999)}",
        "inpe": str(random.randint(100_000_000, 999_999_999)),
        "rc": str(random.randint(100_000, 999_999)),
        "patente": str(random.randint(1_000_000, 9_999_999)),
        "longitude": round(random.uniform(-9.0, -1.0), 6),
        "latitude": round(random.uniform(27.0, 36.0), 6),
        "region": region,
        "city": city,
        "user_id": user_id,
    }
    try:
        res = requests.post(PHARMACIES_URL, json=payload, timeout=10)
        if res.status_code in (200, 201):
            print(f"   ✅ Pharmacy created: {payload['name']} ({city}, {region})")
            return True
        print(f"   ❌ Pharmacy creation failed ({res.status_code}): {res.text}")
        return False
    except requests.RequestException as err:
        print(f"   ❌ Pharmacy request error: {err}")
        return False

def create_product(i):
    name = f"{random.choice(PRODUCT_NAMES)} {random.choice(DOSAGES)} #{i}"
    reimbursable = random.choice([True, False])
    ppm_price = round(random.uniform(5, 400), 2)

    payload = {
        "name": name,
        "form": random.choice(FORMS),
        "dosage": random.choice(DOSAGES),
        "manufacturer": random.choice(MANUFACTURERS),
        "amm_number": random.randint(100_000, 999_999),
        "ppm_price": ppm_price,
        "tableau": random.choice(["A", "B", "C"]) if random.random() < 0.3 else None,
        "is_reimbursable": reimbursable,
        "code_tarif_reference": f"TR{random.randint(10000, 99999)}" if reimbursable else None,
        "base_remboursement": round(ppm_price * random.uniform(0.7, 1.0), 2) if reimbursable else None,
        "verified": random.choice([True, False]),
        "category": random.choice(CATEGORIES),
    }
    payload = {k: v for k, v in payload.items() if v is not None}

    try:
        res = requests.post(PRODUCTS_URL, json=payload, timeout=10)
        if res.status_code in (200, 201):
            print(f"✅ [{i}/{TOTAL_PRODUCTS}] Product created: {name}")
            return True
        if res.status_code == 409:
            print(f"⚠️ [{i}/{TOTAL_PRODUCTS}] Already exists: {name}")
            return True
        print(f"❌ [{i}/{TOTAL_PRODUCTS}] Product failed ({res.status_code}): {res.text}")
        return False
    except requests.RequestException as err:
        print(f"❌ Product request error: {err}")
        return False

def seed():
    global registered, pharmacies_created, failed

    print(f"Starting to send {TOTAL_USERS} registration requests to {REGISTER_URL}...\n")

    for i in range(1, TOTAL_USERS + 1):
        region = random.choice(list(MOROCCO_REGIONS.keys()))
        city = random.choice(MOROCCO_REGIONS[region])
        first = random.choice(first_names)
        last = random.choice(last_names)
        clean_last = last.lower().replace(" ", "")
        email = f"{first.lower()}.{clean_last}{i}@example.com"
        role = random.choice(ROLES)

        payload = {
            "first_name": first,
            "last_name": last,
            "email": email,
            "region": region,
            "city": city,
            "password": "Password123!",
            "phone_number": "0666333333",
            "role": role,
        }

        try:
            response = requests.post(REGISTER_URL, json=payload, timeout=10)

            if response.status_code in (200, 201):
                print(f"✅ [{i}/{TOTAL_USERS}] Registered {email} (role: {role})")
                registered += 1

                if role == "pharmacy":
                    user_id = get_user_id_by_email(email)
                    if not user_id:
                        print(f"   ⚠️ couldn't find user_id for {email}, skipping pharmacy creation")
                        failed += 1
                    else:
                        if create_pharmacy(user_id, last):
                            pharmacies_created += 1
                        else:
                            failed += 1
            else:
                print(f"❌ [{i}/{TOTAL_USERS}] Failed: {email} | Status: {response.status_code}")
                print(f"   Reason: {response.text}")
                failed += 1

        except requests.exceptions.ConnectionError:
            print(f"⚠️ [{i}/{TOTAL_USERS}] Connection Error: is your NestJS server running on port 4000?")
            break

        time.sleep(0.1)

    print(f"\nFinished. {registered} users registered, {pharmacies_created} pharmacies created, {failed} failures.")

def seed_products():
    print(f"\nCreating {TOTAL_PRODUCTS} products at {PRODUCTS_URL}...\n")
    created = 0
    for i in range(1, TOTAL_PRODUCTS + 1):
        if create_product(i):
            created += 1
        time.sleep(0.05)
    print(f"\nProducts: {created}/{TOTAL_PRODUCTS} created or already present.")

if __name__ == "__main__":
    seed()
    seed_products()