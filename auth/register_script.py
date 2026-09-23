import requests
import random
import time

url = "http://localhost:4000/auth/register"
roles = ["client", "pharmacy"]

print(f"Starting to send 15 registration requests to {url}...\n")
first_names = ["Taoufiq", "Imad", "Oussama", "Omar", "Youssef", "Amine", "Mehdi", "Karim", "Ali", "Fatima", "Sara", "Meryem", "Nadia", "Salma", "Yasmine"]
last_names = ["Regragui", "El Arouji", "Alami", "Bennani", "Tazi", "Chraibi", "El Fassi", "Mansouri", "Idrissi", "Amrani"]

for i in range(1, 26):
    first = random.choice(first_names)
    last = random.choice(last_names)

    clean_last = last.lower().replace(" ", "")
    email = f"{first.lower()}.{clean_last}{i}@example.com"

    payload = {
        "first_name": first,
        "last_name": last,
        "email": email,
        "password": "Password123!", 
        "phone_number": "0666333333", 
        "role": random.choice(roles)
    }

    try:
        response = requests.post(url, json=payload)
        
        if response.status_code in [200, 201]:
            print(f"✅ [{i}/25] Success: Registered {payload['email']}")
        else:
            print(f"❌ [{i}/25] Failed: {payload['email']} | Status: {response.status_code}")
            print(f"   Reason: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print(f"⚠️ [{i}/25] Connection Error: Is your NestJS server running on port 4000?")
        break 
        
    time.sleep(0.1)

print("\nFinished sending requests.")
