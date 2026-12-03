# PharmInfo

**PharmInfo** is a full-stack, real-time healthcare and pharmacy discovery platform built around a distributed microservices architecture. Designed to connect patients with pharmacies across Morocco, it combines live medication inventory tracking, on-duty pharmacy (*pharmacie de garde*) geolocation, real-time patient-pharmacist messaging, and administrative analytics.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation & Configuration](#installation--configuration)
  - [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Contributors](#contributors)
- [References](#references)

---

## Overview

Finding specific medications or locating an open on-duty pharmacy (*pharmacie de garde*)—especially late at night, on weekends, or during public holidays—is a recurring challenge for patients. Simultaneously, pharmacists need modern digital tools to manage their catalog, publish guard schedules, and communicate directly with patients.

**PharmInfo** addresses both sides through a unified platform tailored to three primary roles:

1. **Patients (Clients):** Search medications across verified pharmacies, filter by city/region, inspect real-time stock status and reimbursement rates (CNOPS reference data), subscribe to stock-availability alerts, and chat directly with pharmacists.
2. **Pharmacists:** Onboard pharmacies, manage medication catalogs and stock levels (including bulk CSV/Excel import and export), configure standard weekday hours and guard shifts (*Jour*, *Nuit*, *24 Heures*), and answer patient inquiries over live WebSockets.
3. **Administrators & Superadministrators:** Review and verify pharmacy and product registrations, manage user roles, monitor live platform analytics, and oversee GDPR compliance workflows.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS, Shadcn UI, Framer Motion, Recharts, MapLibre GL (`mapcn`), Socket.IO Client, IndexedDB (`idb`) |
| **Backend Services** | NestJS (TypeScript), Express.js (TypeScript), FastAPI (Python), Uvicorn |
| **ORMs & Validation** | Prisma ORM, SQLAlchemy (Async), Zod, Pydantic |
| **Databases & Caching** | PostgreSQL 15, Redis 8.8 |
| **Real-Time & Messaging** | Native FastAPI WebSockets, Socket.IO |
| **Security & Auth** | RS256 Asymmetric JWT, Google OAuth 2.0 (`passport-google-oauth20`), Email OTP 2FA (`nodemailer`), MIME Magic-Byte Inspection (`python-magic`) |
| **Infrastructure & DevOps** | Docker, Docker Compose, Nginx Reverse Proxy (TLSv1.2/TLSv1.3), GNU Make, OpenSSL |

---

## Key Features

- **Geolocation & Interactive Map:** Discover nearby open pharmacies and *pharmacies de garde* via interactive MapLibre GL vector maps with timezone-aware (`Africa/Casablanca`) schedule evaluation.
- **Advanced Medication Search:** Search medications by commercial name or category, filter by region, city, in-stock status, and verification status, and sort by price with server-side pagination.
- **Real-Time WebSocket Chat & File Sharing:** 1-on-1 patient-to-pharmacy messaging powered by FastAPI WebSockets, supporting online presence indicators, read receipts, unread counters, message deletion, and secure image/PDF attachments.
- **Live Stock Alerts & Notifications:** Watch specific medications at chosen pharmacies and receive instant Socket.IO push notifications when stock status changes (in stock, low stock, or out of stock).
- **Pharmacy Inventory & Schedule Management:** Dedicated pharmacist portal featuring debounced stock updates, bulk CSV/Excel import and export, weekday working hours configuration, and guard duty scheduling.
- **Multi-Role Authentication & Security:** Asymmetric RS256 JWT authentication, Google OAuth 2.0 onboarding, Two-Factor Authentication (2FA via email OTP), password recovery, Redis-backed token blacklisting, and RBAC (`client`, `pharmacy`, `admin`, `superadmin`).
- **Administrative & Analytics Dashboard:** Interactive Recharts dashboards with per-chart date ranges, dynamic filters, real-time Socket.IO updates, and filtered CSV report exports.
- **File Upload & Quota Enforcement:** Asynchronous media/document uploads validated via binary MIME magic-byte inspection with a 30 MB per-user storage quota.
- **GDPR Data Privacy Suite:** Self-service personal data PDF export and scheduled account/file deletion workflows with email confirmation.

---

## System Architecture

The platform runs behind a single-origin **Nginx TLS Reverse Proxy** (`TLSv1.2`/`TLSv1.3`) on an isolated Docker bridge network, routing traffic to a **Next.js** frontend and **9 specialized backend services**.

### Backend Services (`services/`)

| Service | Directory | Stack | Responsibilities |
| :--- | :--- | :--- | :--- |
| **Auth** | `services/auth` | NestJS (TS) | Email/password auth, Google OAuth 2.0, 2FA OTP, password recovery, RS256 JWT issuance, token blacklisting, and startup superadmin seeding. |
| **Admin** | `services/admin` | NestJS (TS) | Pharmacy/medication verification, CNOPS CSV catalog seeding, user/admin RBAC management, live Socket.IO analytics, and GDPR workflows. |
| **Dashboard** | `services/dashboard` | NestJS (TS) | Pharmacist inventory CRUD, bulk CSV/XLSX import & export (`exceljs`, `fast-csv`), standard hours, and guard shift scheduling. |
| **Home** | `services/home` | Express (TS) | Public landing page metrics and pharmacy onboarding submission endpoints. |
| **Search** | `services/search` | Express (TS) | Multi-criteria medication discovery, regional/city filtering, price sorting, and pagination. |
| **Profiles** | `services/profiles` | Express (TS) | User and pharmacy profile management, Zod validation, 2FA settings, and password updates. |
| **Notifications** | `services/notifications` | Express (TS) | Medication watcher subscriptions, notification history, and real-time Socket.IO stock alerts. |
| **Chat** | `services/chatapp` | FastAPI (Python) | Asynchronous WebSocket messaging (`uvicorn`, `SQLAlchemy`, `asyncpg`), presence tracking, and read receipts. |
| **Upload** | `services/upload` | FastAPI (Python) | MIME magic-byte inspection (`python-magic`), avatar/attachment storage, and 30 MB per-user quota enforcement. |

### Architectural Highlights
- **Stateless Asymmetric Auth (RS256):** The `auth` service signs JWTs using a private RSA key, while all Node.js and Python services verify tokens locally using a mounted read-only public key—eliminating synchronous inter-service auth bottlenecks.
- **Single-Origin Reverse Proxy:** Routing SSR pages, REST endpoints (`/api/*`), Socket.IO, and raw WebSockets through Nginx on a single HTTPS origin prevents CORS friction and avoids third-party cookie restrictions in strict privacy browsers (such as Firefox ETP and Brave Shields).

---

## Database Schema

The PostgreSQL schema is initialized automatically from [`db/init.sql`](db/init.sql).

```mermaid
erDiagram
    users ||--o| pharmacies : "owns (user_id)"
    users ||--o| users_storage : "tracks quota"
    users |o--o{ files : "sends / receives"
    files |o--o| users : "avatar_id"
    files |o--o| pharmacies : "ph_avatar_id"
    pharmacies ||--o{ pharmacy_standard_hours : "has weekly hours"
    pharmacies ||--o{ pharmacy_guards : "has guard shifts"
    pharmacies ||--o{ listed_products : "stocks (ph_id)"
    products ||--o{ listed_products : "listed as (pr_id)"
    listed_products ||--o{ product_watchers : "watched by"
    users ||--o{ product_watchers : "watches"
    users ||--o{ notifications : "receives"
    listed_products |o--o{ notifications : "triggers"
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
        Role role "client | pharmacy | admin | superadmin"
        BOOLEAN enable_2fa
        VARCHAR code_2fa
        TIMESTAMPTZ delete_at
        BOOLEAN deleted_by_admin
        VARCHAR password
        VARCHAR reset_token UK
        TIMESTAMPTZ reset_token_expire_time
        TIMESTAMPTZ change_role
        UUID avatar_id FK
        TIMESTAMPTZ created_at
    }

    pharmacies {
        UUID ph_id PK
        VARCHAR name
        VARCHAR phone
        UUID user_id FK,UK
        NUMERIC_9_6 longitude
        NUMERIC_9_6 latitude
        VARCHAR region
        VARCHAR city
        UUID ph_avatar_id FK
        Status status "pending | accepted"
        TIMESTAMPTZ created_at
    }

    products {
        UUID pr_id PK
        VARCHAR name UK
        VARCHAR form
        VARCHAR dosage
        VARCHAR manufacturer
        VARCHAR amm_number
        DECIMAL_10_2 ppm_price
        VARCHAR_1 tableau
        BOOLEAN is_reimbursable
        DECIMAL_10_2 base_remboursement
        BOOLEAN verified
        VARCHAR category
    }

    listed_products {
        UUID id PK
        UUID ph_id FK "UNIQUE(ph_id, pr_id)"
        UUID pr_id FK "UNIQUE(ph_id, pr_id)"
        BOOLEAN in_stock
        INT quantity
        TIMESTAMPTZ updated_at
        TIMESTAMPTZ created_at
    }

    pharmacy_standard_hours {
        UUID id PK
        UUID ph_id FK "UNIQUE(ph_id, day_of_week)"
        INT day_of_week "0..4 (Mon..Fri)"
        TIME morning_open
        TIME morning_close
        TIME evening_open
        TIME evening_close
    }

    pharmacy_guards {
        UUID id PK
        UUID ph_id FK "UNIQUE(ph_id, guard_date)"
        DATE guard_date
        guard_type type "JOUR | NUIT | 24_HEURES"
    }

    product_watchers {
        UUID id PK
        UUID user_id FK "UNIQUE(user_id, lpr_id)"
        UUID lpr_id FK
    }

    notifications {
        UUID id PK
        UUID user_id FK
        TEXT message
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
        UUID conv_id FK
        UUID sender_id FK
        UUID receiver_id FK
        VARCHAR sender_role
        TEXT msg
        VARCHAR title
        MessageType msg_type "chat | image | application | delete_request"
        BOOLEAN is_read
        TIMESTAMPTZ created_at
    }

    files {
        UUID id PK
        UUID sender_id FK
        UUID receiver_id FK
        TEXT title
        TEXT extension
        INT file_size
        file_type file_type "profile | product | message | document | pharmacy"
        TEXT media_type
        TIMESTAMP created_at
    }

    orphan_files {
        UUID id PK
        TEXT path
    }

    users_storage {
        UUID user_id PK,FK
        BIGINT storage_used
    }

    temporary_users {
        UUID user_id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email UK
    }

    blacklisted_tokens {
        UUID token_id PK
        VARCHAR token UK
        TIMESTAMPTZ expires_at
    }
```

---

## Getting Started

### Prerequisites

Ensure the following tools are installed on your host machine:
- **Docker** & **Docker Compose**
- **GNU Make**
- **OpenSSL** (used to generate RS256 JWT keys)
- **Git**

### Installation & Configuration

1. **Clone the repository:**
   ```bash
   git clone https://github.com/nerovanity/ft_transcendence.git pharminfo && cd pharminfo
   ```

2. **Create environment files from templates:**
   Each service manages an isolated `.env` file alongside the root and frontend directories. Copy every `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   cp frontend/.env.example frontend/.env
   for dir in services/*; do cp "$dir/.env.example" "$dir/.env"; done
   ```

3. **Configure secrets and credentials:**
   Replace placeholder values (`your_*`) across the generated `.env` files:

| `.env` Path | Target Service | Key Variables |
| :--- | :--- | :--- |
| `./.env` | `db_trans` (PostgreSQL) | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` |
| `./frontend/.env` | `frontend` (Next.js) | `NEXT_PUBLIC_*` public endpoints & `*_INTERNAL_URL` SSR endpoints |
| `./services/auth/.env` | `auth` | `DATABASE_URL`, `REDIS_*`, `GOOGLE_CLIENT_*`, `MAIL_*`, `SEND_ANALYTICS_KEY`, `SUPERADMIN_*` |
| `./services/admin/.env` | `admin` | `DATABASE_URL`, `REDIS_*`, `MAIL_*`, `SEND_ANALYTICS_KEY`, `DELETE_USERS_FILES_KEY`, `UPLOAD_URL_TRANS_NETWORK` |
| `./services/dashboard/.env` | `dashboard` | `DATABASE_URL`, `REDIS_*`, `INTERNAL_SECRET_NOTIF`, `INTERNAL_*_URL`, `SEND_ANALYTICS_KEY` |
| `./services/home/.env` | `home` | `DATABASE_URL`, `REDIS_*`, `ADMIN_CONTAINER_URL`, `SEND_ANALYTICS_KEY` |
| `./services/profiles/.env` | `profiles` | `PORT_PROFILES`, `DATABASE_URL`, `REDIS_URL`, `PUBLIC_KEY_EXPRESS` |
| `./services/notifications/.env` | `notifications` | `PORT_NOTIF`, `DATABASE_URL`, `REDIS_URL`, `PUBLIC_KEY_EXPRESS`, `INTERNAL_SECRET_NOTIF` |
| `./services/chatapp/.env` | `chatapp` | `DATABASE_CHATAPP_URL`, `PUBLIC_KEY`, `ALGORITHM`, `REDIS_*`, `UPLOAD_URL_TRANS_NETWORK` |
| `./services/search/.env` | `backend_search` | `DATABASE_URL`, `NEXT_PUBLIC_AUTH_FRONTEND_URL` |
| `./services/upload/.env` | `upload_service` | `UPLOAD_DB_URL`, `PUBLIC_KEY_UPLOAD`, `ALGORITHM`, `REDIS_*`, `DELETE_USERS_FILES_KEY` |

   > **Configuration Notes:**
   > - Ensure the PostgreSQL password in `./.env` matches `DATABASE_URL`, `DATABASE_CHATAPP_URL`, and `UPLOAD_DB_URL` across all backend `.env` files.
   > - Ensure shared internal secrets match between communicating services: `SEND_ANALYTICS_KEY` (`admin`, `auth`, `dashboard`, `home`), `INTERNAL_SECRET_NOTIF` (`dashboard`, `notifications`), and `DELETE_USERS_FILES_KEY` (`admin`, `upload`).
   > - On initial startup, the `auth` service automatically seeds the initial `superadmin` account from `SUPERADMIN_*`, and the `admin` service automatically populates the `products` table from `services/admin/prisma/ref-des-medicaments-cnops.csv`.

### Running the Application

Generate the RS256 keypair (`./keys/private-key.pem` and `./keys/public-key.pem`) and build/start all containers:

```bash
make
```

Once all containers are running, open the application at:
- **Web Application (HTTPS):** `https://localhost:3000`
> **Note:** The app is served over HTTPS with a self-signed certificate for local development. Your browser will show a security warning on first visit. Choose "Advanced" → "Proceed to localhost" to continue.

#### Available Makefile Commands

```bash
make all      # Generate RSA keys and build & start all containers
make up       # Start existing containers in detached mode
make down     # Stop and remove containers
make clean    # Stop containers and remove persistent volumes
make fclean   # Remove ./keys, containers, volumes, and built Docker images
make keys     # Generate RS256 keypair if missing
make re       # Perform a full clean and rebuild (fclean + all)
```

---

## Project Structure

```text
.
├── db/
│   └── init.sql               # PostgreSQL 15 relational schema & enums
├── frontend/                  # Next.js App Router frontend & custom UI components
├── services/
│   ├── admin/                 # NestJS admin moderation, analytics & GDPR service
│   ├── auth/                  # NestJS authentication, OAuth 2.0 & 2FA service
│   ├── chatapp/               # FastAPI WebSocket real-time messaging service
│   ├── dashboard/             # NestJS pharmacist inventory & schedule service
│   ├── home/                  # Express landing page & pharmacy onboarding service
│   ├── notifications/         # Express + Socket.IO stock alert service
│   ├── profiles/              # Express user & pharmacy profile service
│   ├── search/                # Express medication search & filtering service
│   └── upload/                # FastAPI MIME-validated file & quota service
├── tools/
│   ├── keys.sh                # RS256 RSA keypair generator
│   └── nginx/                 # Single-origin TLS reverse proxy configuration
├── docker-compose.yaml
└── Makefile
```

---

## Contributors

- **[Imad Hamani](https://github.com/nerovanity)** — System Architecture, Docker/Nginx Infrastructure, PostgreSQL Schema, Pharmacy Dashboard, Open Pharmacies Geolocation, GDPR Workflows & Admin Analytics
- **[Taoufiq Ibariken](https://github.com/mid-taoufiq)** — Authentication Service (RS256 JWT, Google OAuth 2.0, 2FA OTP), Admin Moderation & Platform Analytics
- **[Khalid Oukoujane](https://github.com/khalidoukoujane)** — UI/UX Design System, Profiles Service & Real-Time Stock Notifications Service
- **[Aymen El Arrouji](https://github.com/aymane5554)** — FastAPI Real-Time WebSocket Chat Service & MIME-Validated File Upload Service
- **[Oussama Essoufi](https://github.com/Essoufi-oussama)** — Medication Search & Filtering Engine, Home Service & Landing Experience

---

## References

- [Next.js Documentation](https://nextjs.org/docs)
- [NestJS Documentation](https://docs.nestjs.com)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [Prisma ORM Documentation](https://www.prisma.io/docs)
- [SQLAlchemy Async Documentation](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)
- [PostgreSQL 15 Documentation](https://www.postgresql.org/docs/15/)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [MapLibre GL JS Documentation](https://maplibre.org/maplibre-gl-js/docs/)
- [Nginx WebSocket Proxying](https://nginx.org/en/docs/http/websocket.html)
