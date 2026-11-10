# PHARMINFO - Public API

*The PHARMINFO Public API provides programmatic read access to PHARMINFO's verified healthcare data over HTTPS. External systems can query the national medicaments catalog, search products by name, and retrieve real-time open and on-duty pharmacies (`pharmacies de garde`) across Morocco.*

---

## Base URL (HTTPS)

All Public API requests are served over **HTTPS** through the Nginx reverse proxy:

```text
https://localhost:3000/api/public_api
```

> **Note (Development Self-Signed TLS Certificate):** In local development, `https://localhost:3000` uses a self-signed certificate. When testing with `curl`, pass the `-k` (`--insecure`) flag, or configure your HTTP client to trust the development certificate.

---

## Authentication & Rate Limiting

### Access Token Header
All endpoints require a valid API token passed in the `token` request header. **(Contact a superadministrator to issue an access token for your client application.)**

```json
{
  "token": "your_issued_token"
}
```

- **Missing or invalid token (`401 Unauthorized`):**
  ```json
  {
    "error": {
      "message": "Please Provide a valid token or contact admin to get one",
      "error": "Unauthorized",
      "statusCode": 401
    },
    "timestamp": "2026-11-10T10:00:00.000Z"
  }
  ```

### Rate Limiting
Requests are rate-limited per IP address to **8 requests per 30 seconds**. Exceeding this limit returns `429 Too Many Requests`.

---

## All Resource Endpoints

### Medicaments (`Products`)

* **`{ GET /api/public_api/products }`:** Get a paginated list of all registered medicaments in the PHARMINFO master database.
  #### Queries:
    - `page` (`number`, `optional`, `Default: 1`): Page number (minimum `1`).
    - `limit` (`number`, `optional`, `Default: 15`): Number of items per page (minimum `1`).

* **`{ GET /api/public_api/products/search }`:** Search registered medicaments by name (case-insensitive partial match).
  #### Queries:
    - `q` (`string`, `required`, `Max length: 100`): Search keyword matching the medicament name.
    - `page` (`number`, `optional`, `Default: 1`): Page number (minimum `1`).
    - `limit` (`number`, `optional`, `Default: 15`): Number of items per page (minimum `1`).

* **`{ GET /api/public_api/products/:id }`:** Get a specific registered medicament's information by its UUID (`pr_id`).
  #### Params:
    - `:id` (`UUID`, `required`): The unique identifier (`pr_id`) of the medicament.

---

### Open Pharmacies

Returns accepted pharmacies that are **currently open** at the time of the request (based on `Africa/Casablanca` time), either through their standard weekday working hours or an active on-duty guard shift (`JOUR`, `NUIT`, or `24_HEURES`).

* **`{ GET /api/public_api/open-pharmacies }`:** Get all open pharmacies at the time of the request.
  #### Queries:
    - `page` (`number`, `optional`, `Default: 1`): Page number (minimum `1`).
    - `limit` (`number`, `optional`, `Default: 15`): Number of items per page (minimum `1`).

* **`{ GET /api/public_api/open-pharmacies/city/:city }`:** Get all open pharmacies in a specific city at the time of the request.
  #### Params:
    - `:city` (`string`, `required`): City name to filter open pharmacies by.
  #### Queries:
    - `page` (`number`, `optional`, `Default: 1`): Page number (minimum `1`).
    - `limit` (`number`, `optional`, `Default: 15`): Number of items per page (minimum `1`).

* **`{ GET /api/public_api/open-pharmacies/region/:region }`:** Get all open pharmacies in a specific region at the time of the request.
  #### Params:
    - `:region` (`string`, `required`): Region name to filter open pharmacies by.
  #### Queries:
    - `page` (`number`, `optional`, `Default: 1`): Page number (minimum `1`).
    - `limit` (`number`, `optional`, `Default: 15`): Number of items per page (minimum `1`).

---

## Example Requests (HTTPS)

```bash
# 1. List medicaments (page 1, 10 items)
curl -k -X GET "https://localhost:3000/api/public_api/products?page=1&limit=10" \
  -H "token: <your_issued_token>"

# 2. Search medicaments by name
curl -k -X GET "https://localhost:3000/api/public_api/products/search?q=doliprane&page=1&limit=5" \
  -H "token: <your_issued_token>"

# 3. Get a single medicament by UUID
curl -k -X GET "https://localhost:3000/api/public_api/products/<product_uuid>" \
  -H "token: <your_issued_token>"

# 4. Get all currently open pharmacies
curl -k -X GET "https://localhost:3000/api/public_api/open-pharmacies?page=1&limit=15" \
  -H "token: <your_issued_token>"

# 5. Get currently open pharmacies by city
curl -k -X GET "https://localhost:3000/api/public_api/open-pharmacies/city/Casablanca" \
  -H "token: <your_issued_token>"

# 6. Get currently open pharmacies by region
curl -k -X GET "https://localhost:3000/api/public_api/open-pharmacies/region/Casablanca-Settat" \
  -H "token: <your_issued_token>"
```