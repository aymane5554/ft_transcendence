*This project has been created as part of the 42 curriculum by ihamani, tibarike, ayel-arr, oessoufi, khoukouj.*

# PharmInfo — ft_transcendence

## Description

**PharmInfo** is a full-stack, microservices-based healthcare and pharmacy discovery platform designed to connect patients with pharmacies across Morocco in real time.

Finding specific medications or locating an open on-duty pharmacy (*pharmacie de garde*)—especially late at night or during weekends and holidays—can be challenging for patients. At the same time, pharmacists need modern digital tools to manage their medication stock, publish their working hours and guard schedules, and respond to patient inquiries efficiently.

### Project Goal
The goal of **PharmInfo** is to provide a centralized, secure, and real-time web platform where:
1. **Patients (Clients)** can search for medications across verified Moroccan pharmacies, filter by city/region/geographical proximity, check real-time stock availability and reimbursement rates (CNOPS/AMO reference data), subscribe to back-in-stock alerts, and chat directly with pharmacists.
2. **Pharmacists** can onboard their pharmacy (with official Moroccan identifiers: `INPE`, `RC`, `Patente`), manage their medication catalog and stock quantities (including bulk CSV/Excel import/export), configure standard working hours and guard shifts (*Jour*, *Nuit*, *24 Heures*), and communicate with patients via live WebSocket chat.
3. **Administrators & Superadministrators** can verify pending pharmacy registrations, moderate the national medication catalog, manage user and admin accounts, monitor platform-wide analytics, and issue/revoke tokens for external consumers of the Public API.
4. **External Systems** can query verified pharmacy and medication data through a rate-limited, token-authenticated **Public REST API**.

### Key Features Overview
- **Geolocation & Interactive Map Search**: Discover nearby pharmacies and *pharmacies de garde* using interactive MapLibre GL maps, distance radius filtering, and region/city selectors.
- **Real-Time Chat & File Sharing**: Instant messaging between clients and pharmacies powered by FastAPI WebSockets, complete with unread badges, read receipts, message deletion, and secure attachment uploads.
- **Real-Time Stock Alerts & Notifications**: Users can watch out-of-stock medications at specific pharmacies and receive instant Socket.IO notifications as soon as the pharmacist restocks them.
- **Pharmacy Dashboard & Inventory Management**: Dedicated dashboard for pharmacists with analytics, stock management, CSV/Excel import/export, working hours configuration, and guard duty scheduling.
- **Multi-Role Authentication & Security**: RS256 asymmetric JWT authentication, Google OAuth 2.0, Two-Factor Authentication (2FA via email OTP), password recovery, token blacklisting, and role-based access control (`client`, `pharmacy`, `admin`, `superadmin`).
- **GDPR Compliance**: Self-service personal data export and account deletion workflows, plus automated storage quota enforcement.
- **Public API**: Dedicated external REST API (`/api/public_api`) protected by API tokens (`token` header) and rate limiting.

---

## Instructions

### Prerequisites
Make sure the following tools are installed on your system before running the project:
- **Docker**
- **GNU Make**
- **OpenSSL** (used to generate RS256 JWT keys)
- **Git**

### 1. Clone the Repository
```bash
git clone git@github.com:nerovanity/ft_transcendence.git
cd ft_transcendence
```

### 2. Environment Configuration (`.env`)
Environment variables are isolated per container so each service only receives the variables it requires. Every service directory (along with the root directory and `frontend/`) includes a `.env.example` template.

#### Step 1: Copy all `.env.example` files to `.env`


#### Step 2: Configure Secrets & Credentials
Update the placeholder values (`<...>`) across the generated `.env` files according to the breakdown below:

| `.env` File Path | Target Container | Required Variables |
| :--- | :--- | :--- |
| `./.env` | `db_trans` (PostgreSQL) | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` |
| `./frontend/.env` | `frontend` (Next.js) | `NEXT_PUBLIC_AUTH_FRONTEND_PORT`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `NEXT_PUBLIC_AUTH_BACKEND_URL`, `NEXT_PUBLIC_ADMIN_BACKEND_URL`, `NEXT_PUBLIC_DASHBOARD_API`, `NEXT_PUBLIC_DASHBOARD_BACKEND_URL`, `NEXT_PUBLIC_PROFILES_URL`, `NEXT_PUBLIC_NOTIF_URL`, `NEXT_PUBLIC_HOME_BACKEND`, `NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_CHAT_BACKEND`, `NEXT_PUBLIC_WS_URL`, `NEXT_PUBLIC_UPLOAD_URL`, `NEXT_PUBLIC_SEARCH_API`, `API_URL`, `ADMIN_CONTAINER_URL`, `PUBLIC_KEY` |
| `./services/auth/.env` | `auth` | `NEXT_PUBLIC_AUTH_BACKEND_PORT`, `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `PRIVATE_KEY`, `PUBLIC_KEY`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `SEND_ANALYTICS_KEY` |
| `./services/admin/.env` | `admin` | `NEXT_PUBLIC_ADMIN_BACKEND_PORT`, `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `PUBLIC_KEY`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `SEND_ANALYTICS_KEY` |
| `./services/dashboard/.env` | `dashboard` | `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `PUBLIC_KEY`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `INTERNAL_SECRET_NOTIF` |
| `./services/Public-api/.env` | `Public-api` | `Public_api_PORT`, `DATABASE_URL` |
| `./services/home/.env` | `home` | `DATABASE_URL`, `REDIS_URL`, `NEXT_PUBLIC_AUTH_FRONTEND_URL` |
| `./services/profiles/.env` | `profiles` | `PORT_PROFILES`, `DATABASE_URL`, `PUBLIC_KEY_LOCAL`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `DELETE_USERS_FILES_KEY`, `UPLOAD_URL_TRANS_NETWORK` |
| `./services/notifications/.env` | `notifications` | `PORT_NOTIF`, `DATABASE_URL`, `PUBLIC_KEY_LOCAL`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `INTERNAL_SECRET_NOTIF` |
| `./services/chatapp/.env` | `chatapp` | `DATABASE_CHATAPP_URL`, `PUBLIC_KEY`, `ALGORITHM` |
| `./services/search/.env` | `search` | `DATABASE_URL` |
| `./services/upload/.env` | `upload` | `PORT`, `UPLOAD_DB_URL`, `PUBLIC_KEY_UPLOAD`, `ALGORITHM`, `DELETE_USERS_FILES_KEY` |

> **Important:** Make sure shared secrets match across communicating services:
> - `<your_db_password>` in `./.env` must match the password inside `DATABASE_URL`, `DATABASE_CHATAPP_URL`, and `UPLOAD_DB_URL` across all backend `.env` files.
> - `SEND_ANALYTICS_KEY` must match between `services/auth/.env` and `services/admin/.env`.
> - `INTERNAL_SECRET_NOTIF` must match between `services/dashboard/.env` and `services/notifications/.env`.
> - `DELETE_USERS_FILES_KEY` must match between `services/profiles/.env` and `services/upload/.env`.

### 3. Build and Start the Project
Use the root `Makefile` to generate the RS256 keypair (`./keys/private-key.pem` and `./keys/public-key.pem`) and build/start all Docker containers:

```bash
make 
```
*(Under the hood, `make all` executes `bash ./tools/keys.sh` followed by `docker compose up -d --build`.)*

If the images and keys are already built, you can start the containers directly with:
```bash
make up
```

Once all containers are healthy, access the application in your browser at:
- **Web Application (HTTPS)**: `https://localhost:3000`


### 4. Makefile Commands & Cleaning Up
```bash
make all      # Generate RSA keys (./tools/keys.sh) and build & start all containers (docker compose up -d --build)
make up       # Start existing containers in detached mode (docker compose up -d)
make down     # Stop and remove containers (docker compose down)
make clean    # Stop containers and remove named volumes (docker compose down -v)
make fclean   # Remove ./keys, stop containers, remove volumes, and remove all built Docker images
make keys     # Generate RSA keys (./tools/keys.sh) if it doesn't exist
make re       # Full clean and restart (runs fclean followed by up)
```

---

## Team Information


| Team Member | Assigned Role(s) | Responsibilities |
| :--- | :--- | :--- |
| **tibarike** | Product Owner (PO), Developer | Defined the project vision and core features, prioritized project requirements, and developed assigned application features. |
| **khoukouj** | Project Manager (PM), Developer | Organized team meetings, facilitated team communication, tracked task progress, and contributed to feature development. |
| **ihamani** | Tech Lead, Developer | Designed the overall project architecture and database structure, managed technical task distribution, and implemented core features. |
| **oessoufi** | Developer | Implemented assigned application features and modules, collaborated on system integration, and participated in code reviews and testing. |
| **ayel-arr** | Developer | Developed assigned application features and modules, worked on frontend/backend integration, and assisted with debugging and testing. |

---

## Project Management

The project was developed collaboratively by a team of five, with responsibilities distributed across different features and services.

- **Task Distribution:** Each member was assigned specific features and responsibilities.
- **Collaboration:** Team members coordinated their work through discussions and regular communication on Discord.
- **Version Control:** Git and GitHub were used to manage the codebase and integrate contributions.
---

## Technical Stack

### 1. Frontend (`frontend/`)
- **Framework**: **Next.js 16** (App Router) with **React 19** and **TypeScript 5**.
- **Styling & UI Components**: **Tailwind CSS v4**, **Shadcn UI**, **Base UI (`@base-ui/react`)**, **Radix/React Aria Components**, **Lucide Icons**, and **Framer Motion** for animations.
- **Maps & Geolocation**: **Mapcn** (`maplibre-gl`) for interactive vector maps, custom pharmacy markers, bounding-box constraints, and geolocation distance visualization.
- **Data Visualization**: **Recharts** (`recharts`) for administrative and pharmacy dashboard analytics.
- **Real-Time Communication**: **Socket.IO Client** (`socket.io-client`) for real-time notifications and admin metrics, plus native browser **WebSockets** for live chat.

### 2. Backend Microservices (`services/`)
The backend is split into **10 specialized microservices** running on an isolated Docker bridge network (`trans`) behind an **Nginx TLS Reverse Proxy**:

| Service | Directory | Framework / Runtime | Responsibilities |
| :--- | :--- | :--- | :--- |
| **Auth Service** | `services/auth` | NestJS 11 (TypeScript) | Registration, login, Google OAuth 2.0, 2FA (email OTP), password reset, RS256 JWT issuance, token refresh & blacklisting. |
| **Admin Service** | `services/admin` | NestJS 11 (TypeScript) | Pharmacy verification (`accepted`/`rejected`), medication catalog CRUD, admin/user management, platform analytics, Socket.IO real-time updates, Public API client management, and GDPR data export / account deletion requests. |
| **Dashboard Service** | `services/dashboard` | NestJS 11 (TypeScript) | Pharmacist portal: inventory listing/unlisting, stock quantity management, bulk CSV/Excel import & export (`exceljs`, `fast-csv`), working hours & guard schedule management, and today's working/guard hours calculation. |
| **Public API Service** | `services/Public-api` | NestJS 11 (TypeScript) | External REST API protected by `token` authentication and `@nestjs/throttler` rate limiting for querying pharmacies, guard duties, and medications. |
| **Home Service** | `services/home` | Express 5 (TypeScript) | Public landing page endpoints, platform statistics, featured/open pharmacies. |
| **Search Service** | `services/search` | Express 5 (TypeScript) | search for medications and pharmacies by name, category, city, region, guard type. |
| **Profiles Service** | `services/profiles` | Express 5 (TypeScript) | User and pharmacy profile management, Zod input validation, password updates.  |
| **Notifications Service** | `services/notifications` | Express 5 (TypeScript) | Product watcher subscriptions and real-time Socket.IO push notifications when watched medications come back in stock. |
| **Chat Service** | `services/chatapp` | FastAPI (Python 3) | Asynchronous WebSocket chat server (`uvicorn`, `SQLAlchemy 2.0`, `asyncpg`), conversation management, read receipts, and message deletion. |
| **Upload Service** | `services/upload` | FastAPI (Python 3) | Secure file & image upload/download service (`python-magic` MIME inspection, `aiofiles`), avatar management, chat attachments, and per-user storage quota tracking (100 MB limit). |

### 3. Database & Caching
- **Primary Database**: **PostgreSQL 15** (`db_trans`)
  - *Why PostgreSQL?* The domain model is highly relational (users, pharmacies, medications, pharmacy-specific stock listings, guard schedules, watchers, conversations, and messages). PostgreSQL provides strict referential integrity (`ON DELETE CASCADE`), native `UUID` generation (`gen_random_uuid()`), `NUMERIC` precision for medication prices and GPS coordinates, composite unique constraints.
- **In-Memory Data Store**: **Redis 8.8** (`redis`)
  - *Why Redis?* Used across microservices for low-latency caching (dashboard/home metrics), temporary 2FA/OTP verification codes, rate-limiting state, and real-time pub/sub coordination.

### 4. Justification for Major Technical Choices
- **Microservices + Polyglot Backend (NestJS, Express, FastAPI)**: Separating concerns into focused services isolates fault domains and allows each service to use the best tool for its workload—NestJS for complex domain modules with dependency injection and DTO validation (`auth`, `admin`, `dashboard`, `Public-api`), lightweight Express 5 services for high-throughput read/profile endpoints (`home`, `search`, `profiles`, `notifications`), and Python FastAPI with `asyncpg` for asynchronous WebSocket streaming (`chatapp`) and binary file inspection (`upload`).
- **Asymmetric JWT (RS256)**: The `auth` service signs JWTs using a private RSA key, while all other Node.js and Python microservices verify tokens independently using the read-only mounted `public-key.pem` without needing synchronous round-trips to the auth container on every request.
- **Nginx Reverse Proxy & TLS Termination**: All external traffic enters through a single HTTPS entrypoint (`tools/nginx/nginx.conf`), eliminating cross-origin cookie issues in production and centralizing SSL/TLS encryption (`TLSv1.2`/`TLSv1.3`) and WebSocket upgrade headers.

---

## Database Schema

The PostgreSQL schema is initialized automatically from [`db/init.sql`]

### Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o| pharmacies : "owns (user_id)"
    users ||--o| users_storage : "tracks quota"
    users ||--o{ files : "uploads"
    files ||--o| users : "avatar_id"
    files ||--o| pharmacies : "ph_avatar_id"
    pharmacies ||--o{ pharmacy_standard_hours : "has weekly hours"
    pharmacies ||--o{ pharmacy_guards : "has guard shifts"
    pharmacies ||--o{ listed_products : "stocks (ph_id)"
    products ||--o{ listed_products : "listed as (pr_id)"
    listed_products ||--o{ product_watchers : "watched by"
    users ||--o{ product_watchers : "watches"
    users ||--o{ notifications : "receives"
    listed_products ||--o{ notifications : "triggers"
    users ||--o{ conversations : "participates (client / pharmacy)"
    conversations ||--o{ messages : "contains"
    users ||--o{ messages : "sends / receives"

    users {
        UUID user_id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR phone
        VARCHAR email UK
        VARCHAR city
        VARCHAR region
        UUID avatar_id FK
        user_role role "client | pharmacy | admin | superadmin"
        BOOLEAN enable_2fa
        VARCHAR password
        TIMESTAMPTZ created_at
    }

    pharmacies {
        UUID ph_id PK
        VARCHAR_9 inpe UK
        VARCHAR rc UK
        VARCHAR patente UK
        VARCHAR name
        VARCHAR phone
        UUID ph_avatar_id FK
        UUID user_id FK, UK
        NUMERIC longitude
        NUMERIC latitude
        VARCHAR region
        VARCHAR city
        pharmacy_status status "accepted | pending | rejected"
        TIMESTAMPTZ created_at
    }

    products {
        UUID pr_id PK
        VARCHAR name UK
        VARCHAR form
        VARCHAR dosage
        VARCHAR manufacturer
        VARCHAR_50 amm_number
        NUMERIC_10_2 ppm_price
        VARCHAR_1 tableau "A | B | C"
        BOOLEAN is_reimbursable
        NUMERIC_5_2 taux_remboursement
        VARCHAR_50 code_tarif_reference
        NUMERIC_10_2 base_remboursement
        BOOLEAN verified
        VARCHAR category
        TIMESTAMPTZ created_at
    }

    listed_products {
        UUID id PK
        UUID ph_id FK
        UUID pr_id FK
        BOOLEAN in_stock
        INT quantity
        TIMESTAMPTZ created_at
    }

    pharmacy_standard_hours {
        UUID hr_id PK
        UUID ph_id FK
        INT day_of_week "0..4"
        TIME morning_open
        TIME morning_close
        TIME evening_open
        TIME evening_close
        BOOLEAN is_closed
    }

    pharmacy_guards {
        UUID grd_id PK
        UUID ph_id FK
        DATE guard_date
        guard_type type "JOUR | NUIT | 24_HEURES"
    }

    product_watchers {
        UUID id PK
        UUID user_id FK
        UUID lpr_id FK
        TIMESTAMPTZ created_at
    }

    notifications {
        UUID notif_id PK
        UUID user_id FK
        VARCHAR message
        UUID lpr_id FK
        BOOLEAN is_read
        TIMESTAMPTZ created_at
    }

    conversations {
        UUID conv_id PK
        UUID user_id FK
        UUID ph_id FK
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    messages {
        UUID ms_id PK
        UUID sender_id FK
        UUID receiver_id FK
        UUID conv_id FK
        user_role sender_role
        TEXT msg
        TEXT title
        message_type msg_type "chat | image | file | voice | delete_request"
        BOOLEAN is_read
        TIMESTAMPTZ created_at
    }

    files {
        UUID file_id PK
        UUID user_id FK
        TEXT file_path
        VARCHAR mime_type
        INT size_bytes
        TIMESTAMPTZ created_at
    }

    users_storage {
        UUID user_id PK, FK
        BIGINT storage_used
        BIGINT max_limit "Default 100 MB"
        TIMESTAMPTZ updated_at
    }

    PublicApi_clients {
        UUID id PK
        VARCHAR full_name
        VARCHAR token UK
        VARCHAR email UK
        TIMESTAMPTZ created_at
    }

    temporary_users {
        UUID temp_id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email UK
        TIMESTAMPTZ created_at
    }

    blacklisted_tokens {
        UUID token_id PK
        TEXT token UK
        TIMESTAMPTZ expires_at
    }
```

### Tables Summary
1. **`users`**: Stores all platform accounts (`client`, `pharmacy`, `admin`, `superadmin`), credentials, 2FA flag, and location.
2. **`temporary_users`**: Holds pre-onboarding user records during multi-step registration/OAuth flows.
3. **`pharmacies`**: Stores official pharmacy metadata (`inpe`, `rc`, `patente`), GPS coordinates (`latitude`, `longitude`), profile views, and moderation `status` (`accepted`, `pending`, `rejected`).
4. **`pharmacy_standard_hours`**: Weekly opening/closing hours (morning and evening shifts) per pharmacy.
5. **`pharmacy_guards`**: Scheduled on-duty guard shifts (`JOUR`, `NUIT`, `24_HEURES`) per pharmacy and date.
6. **`products`**: National medication catalog including pharmaceutical form, dosage, AMM number, PPV price, reimbursement rate, and schedule (`tableau` A/B/C).
7. **`listed_products`**: Many-to-many join table linking a pharmacy (`ph_id`) to a medication (`pr_id`) with current `quantity` and `in_stock` status.
8. **`product_watchers`**: Subscriptions of clients watching specific `listed_products` for restock alerts.
9. **`notifications`**: Persisted user notifications triggered when watched medications become available.
10. **`conversations` & `messages`**: Real-time chat threads and messages (text, images, files, voice notes, deletion requests) between clients and pharmacies.
11. **`files` & `users_storage`**: Metadata for uploaded files and per-user storage quota tracking (`max_limit = 104,857,600` bytes).
12. **`PublicApi_clients`**: Registered external API consumers and their unique authentication tokens.
13. **`blacklisted_tokens`**: Revoked JWT tokens stored until their natural expiration timestamp.

---

## Features List

| Feature | Description | Team Member(s) |
| :--- | :--- | :--- |
| **Authentication & OAuth 2.0** | Email/password signup & login, Google OAuth 2.0 login, onboarding, RS256 JWT cookies, and token blacklisting on logout. | *Tibarike* |
| **Two-Factor Authentication (2FA)** | Email OTP verification for `admin`/`superadmin` accounts and optional 2FA toggle for users, backed by Redis TTL keys and Nodemailer. | *Tibarike* |
| **Interactive Pharmacy & Guard Map** | Mapcn(MapLibre GL) map displaying nearby pharmacies, *pharmacies de garde* (`JOUR`, `NUIT`, `24_HEURES`). | *Ihamani* |
| **Medication Search Engine** | Search medications by commercial name, DCI/category, reimbursement status, and geographical proximity to pharmacies that have them in stock. | *oessoufi* |
| **Pharmacy Inventory & Bulk Import/Export** | Pharmacist dashboard to list/unlist medications, update stock quantities with debounced inputs, bulk delete, and import/export stock via CSV or Excel. | *Ihamani* |
| **Working Hours & Guard Scheduling** | Pharmacists can configure morning/evening standard hours and schedule upcoming guard duties, dynamically reflected on the public "Open Pharmacies" page. | *Ihamani* |
| **Back-in-Stock Watchers & Real-Time Alerts** | Clients can subscribe to out-of-stock medications at a pharmacy; when restocked, the `dashboard` service triggers `notifications` to push live Socket.IO alerts. | *Khoukouj* |
| **Real-Time WebSocket Chat** | Live 1-on-1 messaging between patients and pharmacies with online/offline presence indicators, unread counters, read receipts, message deletion, and file/image attachments. | *ayel-arr* |
| **File Upload & Quota Management** | avatar and chat file uploads validated via `python-magic` MIME checks and enforced against a 30 MB per-user storage quota. | *ayel-arr* |
| **Admin & Superadmin Governance Portal** | Approve/reject pharmacy registrations, verify/add medications, manage users and admins, view live regional/national charts, export CSV analytics, and manage Public API tokens. | *Tibarike* |
| **GDPR Data Privacy Suite** | Users can request a full export of their personal data or request permanent account & file deletion directly from their profile settings. | *Ihamani* |
| **Public REST API** | External rate-limited API (`/api/public_api`) authenticated via `token` headers for third-party healthcare integrations (see [`services/Public-api/DOCS.md`](services/Public-api/DOCS.md)). | *Ihamani* |

---

## Modules

### Point Calculation Summary
- **Major Modules**: $6 \times 2\text{ pts} = 12\text{ pts}$
- **Minor Modules**: $10 \times 1\text{ pt} = 10\text{ pts}$
- **TOTAL**: **22 points** (**Major**: $12\text{ pts}$ | **Bonus**: $10\text{ pts}$)

#### Major Modules (2 points each — 12 points)

| # | Category | Module Name | Points | Team Member(s) |
| :-: | :--- | :--- | :---: | :--- |
| 1 | Web | **Framework for frontend + backend** (`Next.js` + `NestJS` / `FastAPI` / `Express`) | 2 | *All the team* |
| 2 | Real-Time | **WebSockets (real-time)** (Live chat, real-time notifications & live admin events) | 2 | *ayel-arr, Khoukouj* |
| 3 | Architecture | **Backend as microservices** (10 loosely-coupled microservices) | 2 | *All the team* |
| 4 | Public API | **Public API** (Secured with API keys, rate-limited, 5+ endpoints) | 2 | *Ihamani* |
| 5 | User Management & Security | **Advanced permissions system** (Multi-role: `client`, `pharmacy`, `admin`, `superadmin`) | 2 | *Tibarike* |
| 6 | Data & Analytics | **Advanced analytics dashboard** (Admin & Pharmacy interactive analytics dashboards) | 2 | *Tibarike, Ihamani* |
| | | **Subtotal (Majors)** | **12 pts** | |

#### Minor Modules (1 point each — 10 points)

| # | Category | Module Name | Points | Team Member(s) |
| :-: | :--- | :--- | :---: | :--- |
| 1 | Database | **ORM** (`Prisma ORM` & `SQLAlchemy 2.0 Async`) | 1 | *All the team* |
| 2 | Search & Navigation | **Advanced search**  | 1 | *oessoufi* |
| 3 | Authentication | **OAuth 2.0** (Google OAuth 2.0 remote authentication) | 1 | *Tibarike* |
| 4 | Security | **2FA** (Two-Factor Authentication via email OTP) | 1 | *Tibarike* |
| 5 | Web / Compatibility | **Support for additional browsers** (Full compatibility across Google Chrome, Mozilla Firefox & Brave) | 1 | *All the team* |
| 6 | Privacy | **GDPR** (Personal data export & account deletion workflows) | 1 | *Ihamani* |
| 7 | Real-Time / Alerts | **Notification system** (Stock-alert subscribers & real-time back-in-stock push notifications) | 1 | *Khoukouj* |
| 8 | Data Management | **Data export/import** (Bulk CSV & Excel stock import/export and analytics CSV export) | 1 | *Ihamani* |
| 9 | File System | **File upload** (Secure file/avatar upload with MIME verification & storage quota tracking) | 1 | *ayel-arr* |
| 10 | Web / UI | **Custom-made design system** (Reusable components, custom color palette, typography & icons) | 1 | *All the team* |
| | | **Subtotal (Minors)** | **10 pts** | |

---

### Module Justifications & Implementation Details

#### Major Modules

1. **Framework for Frontend + Backend (2 pts)**:
   - *Justification*: Using modern, strongly-typed frameworks accelerates development, enforces structured architecture, and provides built-in security and validation primitives.
   - *Implementation*: The frontend is built with **Next.js 16** (App Router), **React 19**, and **Tailwind CSS v4** (`frontend/`). The backend uses **NestJS 11** (`auth`, `admin`, `dashboard`, `Public-api`), **Express 5** with TypeScript (`home`, `search`, `profiles`, `notifications`), and **FastAPI** with Python 3 (`chatapp`, `upload`).

2. **WebSockets — Real-Time Communication (2 pts)**:
   - *Justification*: Instant communication between patients and pharmacists, as well as live stock-alert notifications and real-time admin dashboard updates, require persistent bi-directional connections.
   - *Implementation*: Implemented via native **FastAPI WebSockets** (`/api/chatapp/ws`) in `services/chatapp` for real-time messaging, read receipts, online presence, and message deletions, alongside **Socket.IO** servers in `services/notifications` (`/api/notifications/socket.io`) and `services/admin` (`/api/admin/socket.io`).

3. **Backend as Microservices (2 pts)**:
   - *Justification*: Decoupling the backend into 10 single-responsibility services isolates failures, allows independent scaling, and lets each service use the best runtime (Node.js/TypeScript or Python) for its domain.
   - *Implementation*: Orchestrated via `docker-compose.yaml` on the internal `trans` bridge network behind an **Nginx TLS Reverse Proxy** (`tools/nginx/nginx.conf`), sharing RS256 public key verification (`keys/public-key.pem`) and Redis caching.

4. **Public API — Secured, Rate-Limited, 5+ Endpoints (2 pts)**:
   - *Justification*: Enables external healthcare platforms and third-party developers to query products, and open pharmacies now.
   - *Implementation*: Built in `services/Public-api` (exposed over HTTPS at `https://localhost:3000/api/public_api`) using NestJS and `@nestjs/throttler` for rate limiting (8 requests / 30s per IP). Requests are authenticated via the `token` header against tokens stored in `PublicApi_clients` (managed by superadmins) and expose 6 endpoints covering paginated products (`/products`), product name search (`/products/search`), product lookup by ID (`/products/:id`), and real-time open/on-duty pharmacies (`/open-pharmacies`, `/open-pharmacies/city/:city`, `/open-pharmacies/region/:region`).

5. **Advanced Permissions System (2 pts)**:
   - *Justification*: The platform serves four distinct actors (`client`, `pharmacy`, `admin`, `superadmin`) with strict boundaries on data access and administrative actions.
   - *Implementation*: Enforced at multiple layers: Next.js edge/server proxy middleware (`frontend/proxy.ts`) for route protection, custom NestJS/Express/FastAPI role guards verifying RS256 JWT claims, pharmacy onboarding status checks (`accepted` vs `pending`/`rejected`), and superadmin-only privileges for managing admins and Public API clients.

6. **Advanced Analytics Dashboard (2 pts)**:
   - *Justification*: Pharmacists and platform administrators need actionable insights into medication stock distribution, regional pharmacy coverage, profile views, and platform growth.
   - *Implementation*: Implemented across `services/admin` and `services/dashboard` with Redis caching and rendered in the frontend using **Recharts** (regional breakdowns, stock vs. out-of-stock ratios, verified product stats, and live Socket.IO counter updates).

#### Minor Modules

1. **ORM (1 pt)**:
   - *Justification*: Prevents SQL injection, provides type-safe database queries, and simplifies relational joins across 14 PostgreSQL tables.
   - *Implementation*: **Prisma ORM** is used across all TypeScript/Node.js microservices (`auth`, `admin`, `dashboard`, `Public-api`, `home`, `search`, `profiles`, `notifications`), and **SQLAlchemy 2.0 (AsyncPG)** is used in the Python FastAPI microservices (`chatapp`, `upload`).

2. **Advanced Search — Filters, Sort & Pagination (1 pt)**:
   - *Justification*: Users must quickly locate specific medications or open pharmacies across thousands of records using multiple criteria.
   - *Implementation*: Implemented in `services/search`, `services/home`, `services/admin`, and `services/dashboard` supporting full-text search, category/reimbursement filters, region/city filtering, guard-shift filtering (`JOUR`, `NUIT`, `24_HEURES`), GPS distance sorting, and server-side pagination.

3. **OAuth 2.0 (1 pt)**:
   - *Justification*: Allows frictionless, secure sign-in using existing Google accounts without manually managing passwords.
   - *Implementation*: Implemented in `services/auth` using `passport-google-oauth20` (`/api/auth/auth/google` and `/api/auth/auth/google/callback`), seamlessly linking to the user/pharmacy onboarding flow (`temporary_users`).

4. **Two-Factor Authentication — 2FA (1 pt)**:
   - *Justification*: Protects sensitive administrative and user accounts with a second verification factor upon login.
   - *Implementation*: Implemented in `services/auth` using time-limited 6-digit OTP codes stored in Redis and delivered via SMTP (`nodemailer`), mandatory for `admin`/`superadmin` accounts and configurable for standard users.

5. **Support for Additional Browsers (1 pt)**:
   - *Justification*: Patients and pharmacists access healthcare platforms from diverse environments and browser engines , requiring consistent UI/UX and feature parity across browsers.
   - *Implementation*: Tested and verified across **Google Chrome**, **Mozilla Firefox**, and **Brave**:
     - **Single-Origin Reverse Proxy (`Nginx` HTTPS)**: Routing all frontend pages, REST APIs (`/api/*`), and WebSockets (`wss://`) through a single origin (`https://localhost:3000`) ensures `access_token` and `refresh_token` cookies are treated as first-party cookies, avoiding third-party cookie blocking in **Firefox Enhanced Tracking Protection (ETP)** and **Brave Shields**.
     - **Cross-Browser Styling & Components**: Built with **Tailwind CSS v4** (`@tailwindcss/postcss`), standard Flexbox/Grid layouts, and accessible UI primitives (`@base-ui/react`, `react-aria-components`, `react-datepicker`) for consistent rendering across Chrome, Brave, and Mozilla Firefox.
     - **Standardized Web APIs**: Uses standard `WebSocket`, `Socket.IO`, `IndexedDB` (`idb` with graceful network fallback), and `WebGL2` (`maplibre-gl`) APIs.
   - *Documented Browser-Specific Limitations*:
     - **Geolocation on Mozilla Firefox (Linux)**: `navigator.geolocation` in Firefox on Linux relies on the OS `geoclue` service; if disabled on the host machine or blocked by the user, the application gracefully falls back to default/manual region and city selection.
     - **Native `<input type="time">` Locale Formatting**: While time values are stored and transmitted strictly in 24-hour `HH:mm` format, native browser time inputs visually display 12-hour (`AM/PM`) or 24-hour format depending on the browser's configured display locale.
     - **IndexedDB in Strict Private Windows**: In Firefox Private Browsing or Brave Private Windows where persistent `IndexedDB` storage is restricted, the chat module automatically catches the storage exception and falls back to fetching messages directly from the backend API.

6. **GDPR Compliance (1 pt)**:
   - *Justification*: Ensures users retain full ownership and control over their personal data in compliance with privacy regulations.
   - *Implementation*: Implemented in `services/admin`, allowing users to download a complete PDF document of their personal/profile data or permanently delete their account and associated files.

7. **Notification System — Stock-Alert Subscribers (1 pt)**:
   - *Justification*: Patients looking for out-of-stock medications need automated alerts the moment a pharmacy restocks the item.
   - *Implementation*: Clients subscribe to specific pharmacy products (`product_watchers`). When a pharmacist updates stock or lists a product in `services/dashboard`, an internal api triggers `services/notifications` to persist a notification and emit a live Socket.IO event to all subscribers.

8. **Data Export / Import (1 pt)**:
   - *Justification*: Pharmacists managing hundreds of medications need bulk spreadsheet import/export capabilities, and admins need downloadable analytics reports.
   - *Implementation*: Built in `services/dashboard` using `exceljs` and `fast-csv` to support bulk CSV/XLSX stock import and export, as well as CSV analytics export in the admin portal.

9. **File Upload (1 pt)**:
   - *Justification*: Supports user/pharmacy avatars and rich media/document sharing in patient-pharmacist chat while preventing abuse or disk exhaustion.
   - *Implementation*: Built in `services/upload` with FastAPI, validating binary magic bytes via `python-magic`, storing files asynchronously with `aiofiles`, and enforcing a 30 MB per-user quota tracked in `users_storage`.

10. **Custom-Made Design System (1 pt)**:
    - *Justification*: Maintaining visual consistency, accessibility, and responsive behavior across client, pharmacist, and administrator portals requires a unified design language and reusable UI building blocks.
    - *Implementation*: Built in `frontend/` using **Tailwind CSS v4** with custom CSS theme tokens in `app/globals.css`:
      - **Color Palette**: Custom healthcare theme variables (`--primary: #059669`, `--secondary: #81f5b9`, `--tertiary: #064E3B`, `--background: #f8fafc`, `--foreground: #0f172a`, `--text-primary`, `--text-secondary`, `--text-accent`, `--text-caption`, and `--borders: #bfc1c7`).
      - **Typography**: Dual-font hierarchy configured in `app/fonts.tsx` and `app/layout.tsx` combining **Poppins** (`400`, `600`, `700`) for headings, modals, and navigation with **Inter** (`--font-sans`) for body copy, tables, and form controls.
      - **Icons**: Standardized iconography across the platform using **Material Symbols**, **Lucide Icons** (`lucide-react`), and **React Icons** (`react-icons`).
      - **15+ Reusable Components**: Includes `DashTile` (`components/DashTitle.tsx`), `Template` (`components/Template.tsx`), `DropDown` (`components/Dropdown.tsx`), `ConfirmationModal` (`components/Deleteconfirmemodal.tsx`), `SideBar` (`components/SideBar.tsx`), `NavLink` (`components/nav_comps/nav_link.tsx`), `MobileBottomNav` (`components/nav_comps/mobile_bottom_nav.tsx`), `MobileTopBar` (`components/nav_comps/mobile_top_bar.tsx`), `SideLogo` (`components/nav_comps/Logo.tsx`), `Nav` (`components/Nav.tsx`), `SearchBar` (`components/Searchbar.tsx`), `Notif` (`components/Notif.tsx`), `ProfileMenu` (`components/profileMenu.tsx`), `Avatar` uploader (`components/avatar.tsx`), `SimpleBarChart` / `HorizontalBar` / `AnalyticsPie` (`components/charts.tsx`), loading skeletons (`components/skeletons.tsx`), `Toaster` / `Toast` (`components/ui/toast.tsx`), `Button` (`components/ui/button.tsx`), and `Footer` (`components/Footer.tsx`).

---

## Individual Contributions

Below is a detailed breakdown of each team member's contributions, the specific microservices, frontend pages, and modules they implemented, and the technical challenges they overcame during development.

### 1. `ihamani`
- **Infrastructure, Database**:
  - **Docker & Container (`docker-compose.yaml`, `Makefile`, `Dockerfiles`)**: Designed the multi-container microservice architecture across the isolated `trans` bridge network, healthcheck dependencies, per-service `.env` isolation, persistent volumes, and automated RSA keypair generation (`tools/keys.sh`).
  - **Nginx TLS Reverse Proxy (`tools/nginx/nginx.conf`, `tools/nginx/Dockerfile`)**: Configured the single-origin HTTPS entrypoint (`https://localhost:3000`, `TLSv1.2`/`TLSv1.3`, HTTP/2), automated self-signed certificate generation, path-based routing (`/api/*`) to all 10 backend microservices, and WebSocket `Upgrade` proxying for Socket.IO and FastAPI WebSockets.
  - **Database Schema (`db/init.sql`)**: Designed and authored the complete PostgreSQL 15 relational schema (13 tables, custom `ENUM` types, foreign key cascade rules, composite unique constraints, and B-tree indexes) as well as the synchronized Prisma schemas across services.
- **Services & Backend Components**:
  - **Dashboard Service (`services/dashboard`)**: Designed and implemented the NestJS pharmacist backend, including inventory management (`listed_products` CRUD, stock quantity updates), bulk CSV & Excel stock import/export (`fast-csv`, `exceljs`), standard weekday working hours configuration (`pharmacy_standard_hours`), guard duty shift scheduling (`pharmacy_guards`).
  - **Public API Service (`services/Public-api`)**: Built the external NestJS REST API (`/api/public_api`), including custom `token` header authentication (`apiGuard`), per-IP rate limiting (`@nestjs/throttler`), paginated/searchable medicament endpoints, and real-time open pharmacy endpoints (`/open-pharmacies`, `/city/:city`, `/region/:region`), along with the Public API documentation (`DOCS.md`).
  - **Public API Client Management Endpoints (`services/admin`)**: Implemented the backend endpoints for generating, emailing, listing, and revoking 48-character hex API tokens for external Public API consumers (`PublicApi_clients`).
  - **GDPR Endpoints (`services/profiles`)**: Implemented the GDPR personal data export and account deletion endpoints, with email confirmation.
  - **Open Pharmacies Now Endpoints**: Implemented a page with interactive map showing open pharmacies now with `Casablanca/africa` timezone
- **Frontend Pages & Components (`frontend/`)**:
  - **Pharmacy Dashboard Frontend (`/dashboard/*`)**: Built the pharmacist portal UI, including medication stock management table with debounced quantity updates, bulk CSV/XLSX import/export modals,search with filter for listed products, working hours editor, and guard duty calendar.
  - **Open Pharmacies Now Page (`/open-pharmacies`)**: Built the interactive open pharmacies discovery page featuring the **MapLibre GL (`mapcn`)** interactive map.
  - **Admin Public API Clients UI (`app/admin/Public_api_clients`)**: Built the superadmin interface for issuing and revoking Public API client tokens and sending issued token in email.
- **Challenges Faced & How They Were Overcome**:
  - *Single-Origin HTTPS & WebSocket Routing Across 10 Microservices*: Routing Next.js SSR, REST APIs, Socket.IO, and native FastAPI WebSockets without CORS or third-party cookie issues across Chrome, Firefox, and Brave was solved by placing all containers behind an Nginx TLS reverse proxy on port `3000` with dedicated `/api/<service>/` location blocks and `Upgrade`/`Connection` headers.
  - *Timezone-Accurate Open Pharmacy Queries*: Determining whether a pharmacy is open right now required combining two different schedules (weekday morning/evening `TIME` ranges and date-specific `JOUR`/`NUIT`/`24_HEURES` guard shifts) across container UTC clocks and Moroccan local time (`Africa/Casablanca`). This was solved by normalizing current timestamps to `Africa/Casablanca` military time and constructing composite Prisma `OR` queries that evaluate both standard hours and active guard shifts in a single database query.
  - *Bulk Spreadsheet Parsing & Validation*: Handling large CSV and Excel uploads without blocking the Node.js event loop or inserting malformed rows was resolved by streaming CSV buffers via `fast-csv`, parsing workbooks with `exceljs`, validating each row against the national `products` catalog, and batching database upserts.

---

### 2. `tibarike`
- **Services & Backend Components**:
  - **Auth Service (`services/auth`)**: Architected and implemented the NestJS authentication microservice, including multi-step user & pharmacy registration (`temporary_users`), login, RS256 asymmetric JWT signing (`access_token` and `refresh_token` in `HttpOnly` cookies), token refresh & logout blacklisting (`blacklisted_tokens`), **Google OAuth 2.0** (`passport-google-oauth20`), **Two-Factor Authentication (2FA)** via 6-digit email OTPs stored in Redis, and password recovery flows via SMTP (`nodemailer`).
  - **Admin Service (`services/admin`)**: Built the NestJS administrative governance microservice, including pharmacy registration verification (`accepted`/`rejected` status transitions with email notifications), national medication catalog CRUD & verification, user/admin role management (`admin` vs. `superadmin` guards), platform-wide analytics with Redis caching, CSV analytics export, and real-time **Socket.IO** admin event broadcasting.
- **Frontend Pages & Components (`frontend/`)**:
  - **Auth Frontend (`app/(auth)/*`)**: Built the login, multi-step client/pharmacy signup, Google OAuth callback handling, 2FA OTP verification screen, and forgot/reset password pages, as well as the Next.js route-protection proxy middleware (`frontend/proxy.ts`).
  - **Admin Portal Frontend (`app/admin/*`)**: Built the administrative dashboard UI, including live KPI cards, regional and stock distribution charts (`recharts`), pharmacy moderation queues, medication catalog management modals, and user/admin management tables.
- **Challenges Faced & How They Were Overcome**:
  - *Stateless Microservice Authentication with Token Revocation*: Sharing authentication state across 10 polyglot microservices (NestJS, Express, and Python FastAPI) without querying the `auth` container on every request was solved by using **RS256 asymmetric RSA keys**—`auth` signs JWTs with `private-key.pem` while all other services independently verify signatures using `public-key.pem`, paired with a `blacklisted_tokens` check for revoked sessions.
  - *Multi-Step OAuth & Pharmacy Onboarding*: Because Google OAuth only provides basic profile fields while pharmacies require Moroccan legal identifiers (`INPE`, `RC`, `Patente`, GPS coordinates), a `temporary_users` staging table and onboarding token flow were introduced to seamlessly bridge OAuth sign-in with role-specific registration.

---

### 3. `khoukouj`
- **UI/UX Design & Visual Identity**:
  - **Platform UI/UX Design**: Led the overall user interface and user experience design across the **PharmInfo** platform—defining the healthcare color palette, typography, responsive layouts, component styling guidelines, and consistent visual identity across client, pharmacist, and administrator views.
- **Services & Backend Components**:
  - **Profiles Service (`services/profiles`)**: Implemented the Express 5 TypeScript profile management microservice, including client and pharmacy profile retrieval, Zod-validated profile updates, password change workflows, and avatar synchronization.
  - **Notifications Service (`services/notifications`)**: Built the Express 5 + **Socket.IO** real-time notification microservice, managing `product_watchers` subscriptions (clients watching out-of-stock medications at specific pharmacies), persisting notification records, and pushing live Socket.IO alerts when the `dashboard` service triggers restock webhooks.
- **Frontend Pages & Components (`frontend/`)**:
  - **Profiles Frontend (`app/profile/*` & `app/dashboard/profile`)**: Built the user and pharmacy profile settings pages, including avatar upload integration, personal/pharmacy metadata forms, password update modals, 2FA toggle, and GDPR data export/account deletion triggers.
  - **Notifications Frontend**: Built the real-time notification bell component, unread badge counter, live Socket.IO listener integration, and notification history dropdown/view.
  - **Contact Us Page (`app/(public)/contact`)**: Designed and implemented the public Contact Us page and inquiry form UI.
- **Challenges Faced & How They Were Overcome**:
  - *Cross-Service Restock Event Delivery*: When a pharmacist updates stock in `services/dashboard`, subscribed clients connected to `services/notifications` needed instant alerts without tight coupling between services. This was solved by designing an internal authenticated webhook (`INTERNAL_SECRET_NOTIF`) from `dashboard` to `notifications`, which queries `product_watchers`, writes to the `notifications` table, and emits targeted Socket.IO events to connected user rooms.
  - *Authenticated Socket.IO Connections Behind Nginx*: Routing persistent Socket.IO connections through the Nginx HTTPS reverse proxy required configuring custom path routing (`/api/notifications/socket.io`), WebSocket `Upgrade` headers, and RS256 JWT cookie parsing during the Socket.IO handshake.

---

### 4. `ayel-arr`
- **Services & Backend Components**:
  - **Chat Service (`services/chatapp`)**: Designed and implemented the asynchronous Python **FastAPI** WebSocket microservice (`SQLAlchemy 2.0 Async`, `asyncpg`), handling 1-on-1 client-to-pharmacy conversations, real-time WebSocket message routing (`/ws`), online/offline presence tracking, unread message counters, read receipts, message deletion requests, and attachment message types (`chat`, `image`, `file`, `voice`).
  - **Upload Service (`services/upload`)**: Built the Python **FastAPI** file & media microservice, implementing asynchronous file streaming (`aiofiles`), binary MIME magic-byte inspection (`python-magic`), avatar and chat attachment storage, internal user-file cleanup hooks (`DELETE_USERS_FILES_KEY`), and strict per-user storage quota tracking (`100 MB` limit in `users_storage`).
- **Frontend Pages & Components (`frontend/`)**:
  - **Chat Frontend (`app/chat/*` & `app/dashboard/chat/*`)**: Built the real-time chat interface for both patients and pharmacists, including conversation sidebars, live WebSocket connection management with automatic reconnection, client-side `IndexedDB` message caching (`idb`), read receipt indicators, file/image attachment previews, and storage quota usage indicators.
  - **Terms of Use Page (`app/(public)/terms`)**: Created and styled the platform Terms of Use page.
- **Challenges Faced & How They Were Overcome**:
  - *Preventing Malicious File Uploads & Enforcing Storage Quotas*: Relying on browser-supplied file extensions or `Content-Type` headers is insecure and vulnerable to disguised script uploads (XSS). This was overcome by inspecting raw file headers in memory with `python-magic` against a strict MIME allowlist and atomically tracking byte usage in the `users_storage` table before committing files to disk.
  - *WebSocket State Synchronization & Offline Resilience*: Keeping unread counts, read receipts, and message deletions synchronized across multiple tabs and slow connections was solved by combining typed WebSocket event frames (`chat`, `read_receipt`, `delete_request`) with local `IndexedDB` caching and graceful API fallback when browser storage is restricted.

---

### 5. `oessoufi`
- **Services & Backend Components**:
  - **Home Service (`services/home`)**: Built the Express 5 TypeScript landing-page microservice, providing platform-wide statistics, featured pharmacies, and dynamic calculation of today's working hours and active guard statuses cached in Redis.
  - **Search & Product Service (`services/search`)**: Designed and implemented the Express 5 search and medication discovery microservice, supporting full-text medication search (by commercial name, category, and reimbursement status), pharmacy search (by name, city, region, and guard duty type), IP-based geolocation fallback (`geoip-lite`), Haversine GPS distance calculation and sorting, and server-side pagination.
- **Frontend Pages & Components (`frontend/`)**:
  - **Home Page Frontend (`app/page.tsx`)**: Built the main landing page, hero search bar, platform statistics section, featured pharmacies carousel, and quick-access navigation.
  - **Search & Products Frontend (`app/(public)/search/*`, `app/(public)/medicines/*`, `app/(public)/pharmacies/*`)**: Built the medication and pharmacy search pages, multi-criteria filter panels (category, reimbursable toggle, city/region, guard type, distance radius), paginated results cards, and detailed product/pharmacy view pages showing stock availability and CNOPS/AMO reimbursement reference data.
  - **Privacy Policy Page (`app/(public)/privacy`)**: Designed and implemented the platform Privacy Policy page detailing data usage and GDPR rights.
- **Challenges Faced & How They Were Overcome**:
  - *Combining Multi-Criteria Filters with Geospatial Proximity*: Filtering medications that are currently in stock at accepted pharmacies while simultaneously filtering by city/region and sorting by GPS distance from the user required complex relational joins across `products`, `listed_products`, and `pharmacies`. This was solved by combining indexed Prisma relational filters with Haversine distance calculations and fallback IP geolocation (`geoip-lite`) when browser GPS permissions are denied.
  - *High-Traffic Landing Page Performance*: Repeatedly aggregating total pharmacies, products, and active guard schedules on every home page visit created unnecessary database load; introducing a Redis caching layer in `services/home` significantly reduced response latency.

---

## Resources

### Documentation & References
- **Next.js Documentation**: [https://nextjs.org/docs](https://nextjs.org/docs)
- **NestJS Documentation**: [https://docs.nestjs.com](https://docs.nestjs.com)
- **FastAPI Documentation**: [https://fastapi.tiangolo.com](https://fastapi.tiangolo.com)

- **Prisma ORM Documentation**: [https://www.prisma.io/docs](https://www.prisma.io/docs)

- **SQLAlchemy 2.0 Async Documentation**: [https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)

- **PostgreSQL 15 Documentation**: [https://www.postgresql.org/docs/15/](https://www.postgresql.org/docs/15/)

- **Socket.IO Documentation**: [https://socket.io/docs/v4/](https://socket.io/docs/v4/)

- **MapLibre GL JS Documentation**: [https://maplibre.org/maplibre-gl-js/docs/](https://maplibre.org/maplibre-gl-js/docs/)

- **Nginx Reverse Proxy & WebSocket Proxying**: [https://nginx.org/en/docs/http/websocket.html](https://nginx.org/en/docs/http/websocket.html)

- **CSV Parsing using fast-csv**: [https://ssojet.com/parse-and-generate-formats/parse-and-generate-csv-in-nestjs#integrating-csv-handling-into-nestjs-services](https://ssojet.com/parse-and-generate-formats/parse-and-generate-csv-in-nestjs#integrating-csv-handling-into-nestjs-services)

- **ExcelJS usage**: [https://github.com/exceljs/exceljs#reading-csv](https://github.com/exceljs/exceljs#reading-csv)

- **shadcn compenents**: [https://ui.shadcn.com](https://ui.shadcn.com);

### How AI Was Used in This Project
In accordance with the 42 curriculum guidelines, AI tools were used in the following areas:
- **Documentation (`README.md`)**:
   - Assisted in structuring the project documentation, generating the Mermaid Entity-Relationship diagram from db.init and helping in formating and grammar errors.
