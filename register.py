import random
import time
import requests
from faker import Faker
 
fake = Faker()
 
REGISTER_URL = "http://localhost:4000/auth/register"
LOOKUP_URL = "http://localhost:4500/admin/users"
PHARMACIES_URL = "http://localhost:4500/admin/pharmacies"

TOTAL_USERS = 25
ROLES = ["client", "pharmacy"]
 
first_names = ["Taoufiq", "Imad", "Oussama", "Omar", "Youssef", "Amine", "Mehdi", "Karim", "Ali",
               "Fatima", "Sara", "Meryem", "Nadia", "Salma", "Yasmine", "charaf"]
last_names = ["Regragui", "El Arouji", "Alami", "Bennani", "Tazi", "Chraibi", "El Fassi",
              "Mansouri", "Idrissi", "Amrani", "toujana"]
 
regions = ["Casablanca-Settat", "Rabat-Salé-Kénitra", "Marrakech-Safi", "Fès-Meknès"]
cities = ["Casablanca", "Rabat", "Marrakech", "Fès", "Salé", "Kénitra"]
 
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
    payload = {
        "name": f"Pharmacie {owner_last_name}",
        "phone": f"05{random.randint(10000000, 99999999)}",
        "inpe": str(random.randint(100_000_000, 999_999_999)),
        "rc": str(random.randint(100_000, 999_999)),
        "patente": str(random.randint(1_000_000, 9_999_999)),
        "longitude": round(random.uniform(-9.0, -1.0), 6),
        "latitude": round(random.uniform(27.0, 36.0), 6),
        "region": random.choice(regions),
        "city": random.choice(cities),
        "user_id": user_id,
    }
    try:
        res = requests.post(PHARMACIES_URL, json=payload, timeout=10)
        if res.status_code in (200, 201):
            print(f"   ✅ Pharmacy created: {payload['name']}")
            return True
        print(f"   ❌ Pharmacy creation failed ({res.status_code}): {res.text}")
        return False
    except requests.RequestException as err:
        print(f"   ❌ Pharmacy request error: {err}")
        return False
 
 
def seed():
    global registered, pharmacies_created, failed
 
    print(f"Starting to send {TOTAL_USERS} registration requests to {REGISTER_URL}...\n")
 
    for i in range(1, TOTAL_USERS + 1):
        first = random.choice(first_names)
        last = random.choice(last_names)
        clean_last = last.lower().replace(" ", "")
        email = f"{first.lower()}.{clean_last}{i}@example.com"
        role = random.choice(ROLES)
 
        payload = {
            "first_name": first,
            "last_name": last,
            "email": email,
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
 
 
if __name__ == "__main__":
    seed()