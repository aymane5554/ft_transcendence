*This project has been created as part of the 42 curriculum by ihamani, tibarike, ayel-arr, oessoufi, khoukouj.*

# PharmInfo — ft_transcendence

## Description

**PharmInfo** is a full-stack healthcare and pharmacy discovery platform built around a distributed backend architecture. Its backend consists of 9 dedicated services, each responsible for a specific application functionality, sharing a centralized database to manage application data and connect patients with pharmacies across Morocco.

Finding specific medications or locating an open on-duty pharmacy (*pharmacie de garde*)—especially late at night or during weekends and holidays—can be challenging for patients. At the same time, pharmacists need modern digital tools to manage their medication stock, publish their working hours and guard schedules, and respond to patient inquiries efficiently.

### Project Goal
The goal of **PharmInfo** is to provide a centralized, secure, and real-time web platform where:
1. **Patients (Clients)** can search for medications across verified Moroccan pharmacies, filter by city/region, check real-time stock availability and reimbursement rates (CNOPS reference data), subscribe to medication stock-status alerts, and chat directly with pharmacists.
2. **Pharmacists** can onboard their pharmacy, manage their medication catalog and stock quantities (including bulk CSV/Excel import/export), configure standard working hours and guard shifts (*Jour*, *Nuit*, *24 Heures*), and communicate with patients via live WebSocket chat.
3. **Administrators & Superadministrators** can verify or reject pending pharmacies and products registrations, manage user and admin accounts, and monitor platform-wide analytics.

### Key Features Overview
- **Geolocation & Interactive Map**: Discover nearby pharmacies and *pharmacies de garde* using interactive MapLibre GL maps.
- **Real-Time Chat & File Sharing**: Instant messaging between clients and pharmacies powered by FastAPI WebSockets, complete with unread badges, read receipts, message deletion, and secure attachment uploads.
- **Real-Time Stock Alerts & Notifications**: Users can watch medications at specific pharmacies and receive instant Socket.IO notifications when their stock status changes, including low-stock and out-of-stock transitions.
- **Pharmacy Dashboard & Inventory Management**: Dedicated dashboard for pharmacists with stock overview metrics, stock management, CSV/Excel import/export, working hours configuration, and guard duty scheduling.
- **Multi-Role Authentication & Security**: RS256 asymmetric JWT authentication, Google OAuth 2.0, Two-Factor Authentication (2FA via email OTP), password recovery, token blacklisting, and role-based access control (`client`, `pharmacy`, `admin`, `superadmin`).
- **Administration Dashboard**: Administrators can review, approve, or reject pharmacy registrations and medication products, manage users and their roles, schedule or cancel account deletions, monitor real-time platform analytics with per-chart date ranges and filters, and export analytics data to CSV. Superadministrators can also create and remove administrator accounts.
- **Search**: Users can search for listed products, filter by region, city, in-stock, and verified status, and sort by price.
- **GDPR Compliance**: Self-service personal data export and account deletion.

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
git clone <repository-url> ft_transcendence && cd ft_transcendence
```

### 2. Environment Configuration (`.env`)
Environment variables are isolated per container so each service only receives the variables it requires. Every service directory (along with the root directory and `frontend/`) includes a `.env.example` template.

#### Step 1: Copy all `.env.example` files to `.env`

#### Step 2: Configure Secrets & Credentials
Update the placeholder values (e.g., `your_*`) across the generated `.env` files according to the breakdown below:

| `.env` File Path | Target Container | Required Variables |
| :--- | :--- | :--- |
| `./.env` | `db_trans` (PostgreSQL) | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` |
| `./frontend/.env` | `frontend` (Next.js) | `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `NEXT_PUBLIC_AUTH_BACKEND_URL`, `NEXT_PUBLIC_ADMIN_BACKEND_URL`, `NEXT_PUBLIC_DASHBOARD_API`, `NEXT_PUBLIC_PROFILES_URL`, `NEXT_PUBLIC_NOTIF_URL`, `NEXT_PUBLIC_HOME_BACKEND`, `NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_CHAT_BACKEND`, `NEXT_PUBLIC_WS_URL`, `NEXT_PUBLIC_UPLOAD_URL`, `NEXT_PUBLIC_SEARCH_API`, `AUTH_INTERNAL_URL`, `ADMIN_INTERNAL_URL`, `DASHBOARD_INTERNAL_API`, `SEARCH_INTERNAL_URL`, `PROFILES_INTERNAL_URL`, `CHAT_INTERNAL_URL` |
| `./services/auth/.env` | `auth` | `NEXT_PUBLIC_AUTH_BACKEND_PORT`, `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `ADMIN_CONTAINER_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `SEND_ANALYTICS_KEY`, `SUPERADMIN_EMAIL`, `SUPERADMIN_FIRST_NAME`, `SUPERADMIN_LAST_NAME`, `SUPERADMIN_PHONE_NUMBER`, `SUPERADMIN_REGION`, `SUPERADMIN_CITY`, `SUPERADMIN_PASSWORD` |
| `./services/admin/.env` | `admin` | `NEXT_PUBLIC_ADMIN_BACKEND_PORT`, `NEXT_PUBLIC_ADMIN_BACKEND_URL`, `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `SEND_ANALYTICS_KEY`, `DELETE_USERS_FILES_KEY`, `UPLOAD_URL_TRANS_NETWORK` |
| `./services/dashboard/.env` | `dashboard` | `PORT`, `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `INTERNAL_SECRET_NOTIF`, `INTERNAL_ADMIN_URL`, `INTERNAL_UPLOAD_URL`, `INTERNAL_NOTIF_URL`, `SEND_ANALYTICS_KEY` |
| `./services/home/.env` | `home` | `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `ADMIN_CONTAINER_URL`, `SEND_ANALYTICS_KEY` |
| `./services/profiles/.env` | `profiles` | `PORT_PROFILES`, `DATABASE_URL`, `REDIS_URL`, `PUBLIC_KEY_EXPRESS`, `NEXT_PUBLIC_AUTH_FRONTEND_URL` |
| `./services/notifications/.env` | `notifications` | `PORT_NOTIF`, `DATABASE_URL`, `REDIS_URL`, `PUBLIC_KEY_EXPRESS`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `INTERNAL_SECRET_NOTIF` |
| `./services/chatapp/.env` | `chatapp` | `DATABASE_CHATAPP_URL`, `PUBLIC_KEY`, `ALGORITHM`, `REDIS_HOST`, `REDIS_PORT`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `UPLOAD_URL_TRANS_NETWORK` |
| `./services/search/.env` | `backend_search` | `DATABASE_URL`, `NEXT_PUBLIC_AUTH_FRONTEND_URL` |
| `./services/upload/.env` | `upload_service` | `UPLOAD_DB_URL`, `PUBLIC_KEY_UPLOAD`, `ALGORITHM`, `REDIS_HOST`, `REDIS_PORT`, `NEXT_PUBLIC_AUTH_FRONTEND_URL`, `DELETE_USERS_FILES_KEY` |

> **Important:** Make sure shared secrets match across communicating services:
> - `your_db_password` in `./.env` must match the password inside `DATABASE_URL`, `DATABASE_CHATAPP_URL`, and `UPLOAD_DB_URL` across all backend `.env` files.
> - `SEND_ANALYTICS_KEY` must match between `services/admin/.env` and the services that push live analytics to it (`auth`, `dashboard`, `home`).
> - `INTERNAL_SECRET_NOTIF` must match between `services/dashboard/.env` and `services/notifications/.env`.
> - `DELETE_USERS_FILES_KEY` must match between `services/admin/.env` and `services/upload/.env`.
> - The first `superadmin` account is created by the `auth` service at startup from the `SUPERADMIN_*` variables (no credentials are stored in `db/init.sql`), and the CNOPS medication catalog (`services/admin/prisma/ref-des-medicaments-cnops.csv`) is seeded automatically by the `admin` service at startup when the `products` table is empty.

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
make keys     # Generate RSA keys (./tools/keys.sh) if they don't exist
make re       # Full clean and rebuild (runs fclean followed by all)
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
- **Framework**: **Next.js** (App Router) with **React** and **TypeScript**.
- **Styling & UI Components**: **Tailwind CSS**, **Shadcn UI**, **Lucide Icons**, and **Framer Motion** for animations.
- **Maps & Geolocation**: **Mapcn** (`maplibre-gl`) for interactive vector maps, custom pharmacy markers, geolocation city lookup, and bounding-box constraints.
- **Data Visualization**: **Recharts** (`recharts`) for administrative dashboard analytics.
- **Real-Time Communication**: **Socket.IO Client** (`socket.io-client`) for real-time notifications and admin metrics, plus native browser **WebSockets** for live chat.

### 2. Backend Services (`services/`)
The backend is split into **9 specialized services** running on an isolated Docker bridge network (`trans`) behind an **Nginx TLS Reverse Proxy**:

| Service | Directory | Framework / Runtime | Responsibilities |
| :--- | :--- | :--- | :--- |
| **Auth Service** | `services/auth` | NestJS (TypeScript) | Registration, login, Google OAuth 2.0, 2FA (email OTP), password reset, startup superadmin seeding, RS256 JWT issuance, and blacklisting with Redis caching. |
| **Admin Service** | `services/admin` | NestJS (TypeScript) | Pharmacy verification (`accepted`/`pending`, deleting rejected requests), medication catalog management (add, verify, reject, delete) & startup CNOPS CSV seeding, admin/user management, platform analytics, Socket.IO real-time updates, and GDPR data export / account deletion requests. |
| **Dashboard Service** | `services/dashboard` | NestJS (TypeScript) | Pharmacist portal: overview summary, inventory listing/unlisting, stock quantity management, bulk CSV/Excel import & export (`exceljs`, `fast-csv`), working hours & guard schedule management, and today's working/guard hours. |
| **Home Service** | `services/home` | Express (TypeScript) | Public landing page stats and pharmacy submission form for pharmacy users. |
| **Search Service** | `services/search` | Express (TypeScript) | Search for listed medications by name or category with city, region, verified, and in-stock filters, price sorting, and pagination. |
| **Profiles Service** | `services/profiles` | Express (TypeScript) | User and pharmacy profile management, Zod input validation, 2FA toggle, and password updates. |
| **Notifications Service** | `services/notifications` | Express (TypeScript) | Product watcher subscriptions, persisted notification history, unread counts, and real-time Socket.IO push notifications when watched medication stock statuses change. |
| **Chat Service** | `services/chatapp` | FastAPI | Asynchronous WebSocket chat server (`uvicorn`, `SQLAlchemy`, `asyncpg`), conversation management, read receipts, and message deletion. |
| **Upload Service** | `services/upload` | FastAPI | Secure file & image upload/download service (MIME inspection), avatar management, chat attachments, and per-user storage quota tracking (30 MB limit). |

### 3. Database & Caching
- **Primary Database**: **PostgreSQL 15** (`db_trans`)
  - *Why PostgreSQL?* Because it is highly relational (users, pharmacies, medications, pharmacy-specific stock listings, guard schedules, watchers, conversations, and messages). PostgreSQL provides strict referential integrity (`ON DELETE CASCADE`), native `UUID` generation (`gen_random_uuid()`), `NUMERIC` precision for medication prices, and composite unique constraints.
- **In-Memory Data Store**: **Redis 8.8** (`redis`)
  - *Why Redis?* Used for caching blacklisted JWT tokens and role-change invalidation timestamps (`change_role:<user_id>`) to reduce database load.

### 4. Justification for Major Technical Choices
- **Distributed Polyglot Backend (NestJS, Express, FastAPI)**: Separating concerns into 9 focused services isolates domains and allows each service to use the best tool for its workload—NestJS for complex domain modules with dependency injection and DTO validation (`auth`, `admin`, `dashboard`), lightweight Express services for read/profile/notification endpoints (`home`, `search`, `profiles`, `notifications`), and Python FastAPI for asynchronous WebSocket streaming (`chatapp`) and binary file inspection (`upload`).
- **Asymmetric JWT (RS256)**: The `auth` service signs JWTs using a private RSA key, while all other Node.js and Python services verify tokens independently using the read-only mounted `public-key.pem` without needing synchronous round-trips to the auth container on every request.
- **Nginx Reverse Proxy & TLS Termination**: All external traffic enters through a single HTTPS entrypoint (`tools/nginx/nginx.conf`), eliminating cross-origin cookie issues in production and centralizing SSL/TLS encryption (`TLSv1.2`/`TLSv1.3`) and WebSocket upgrade headers.

---

## Database Schema

The PostgreSQL schema is initialized automatically from [`db/init.sql`](db/init.sql).

### Entity-Relationship Diagram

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
        INT day_of_week "0..4 (Mon..Fri), UNIQUE(ph_id, day_of_week)"
        TIME morning_open
        TIME morning_close
        TIME evening_open
        TIME evening_close
    }

    pharmacy_guards {
        UUID id PK
        UUID ph_id FK "UNIQUE(ph_id, guard_date)"
        DATE guard_date "UNIQUE(ph_id, guard_date)"
        guard_type type "JOUR | NUIT | 24_HEURES"
    }

    product_watchers {
        UUID id PK
        UUID user_id FK "UNIQUE(user_id, lpr_id)"
        UUID lpr_id FK "UNIQUE(user_id, lpr_id)"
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

### Tables Summary (15 Tables)
1. **`users`**: Stores all platform accounts (`client`, `pharmacy`, `admin`, `superadmin`), credentials, 2FA flag/code, password reset tokens, deletion schedule, role-change timestamp, and location.
2. **`temporary_users`**: Holds pre-onboarding user records during Google OAuth registration flows.
3. **`pharmacies`**: Stores pharmacy metadata, GPS coordinates (`latitude`, `longitude`), location, avatar reference, and moderation `status` (`pending`, `accepted`).
4. **`pharmacy_standard_hours`**: Weekly opening/closing hours (morning and evening shifts, Monday–Friday, `day_of_week` 0–4) per pharmacy.
5. **`pharmacy_guards`**: Scheduled on-duty guard shifts (`JOUR`, `NUIT`, `24_HEURES`) per pharmacy and date.
6. **`products`**: National medication catalog including pharmaceutical form, dosage, AMM number, PPV price, reimbursement status/base, and schedule (`tableau`).
7. **`listed_products`**: Join table linking a pharmacy (`ph_id`) to a medication (`pr_id`) with current `quantity`, `in_stock` status, and timestamps.
8. **`product_watchers`**: Subscriptions of clients watching specific `listed_products` for stock-status alerts.
9. **`notifications`**: User notifications triggered when watched medications change stock status (in stock, low stock, or out of stock).
10. **`conversations`**: 1-on-1 chat threads between a client (`user_id`) and a pharmacy user (`ph_id`).
11. **`messages`**: Real-time chat messages (`chat`, `image`, `application` PDFs, and `delete_request`) belonging to a conversation.
12. **`files`**: Metadata for uploaded profile avatars, pharmacy images, chat attachments, and import documents.
13. **`users_storage`**: Per-user storage quota usage (`storage_used`, capped at 30 MB by the upload service).
14. **`blacklisted_tokens`**: Revoked JWT tokens stored until their natural expiration timestamp.
15. **`orphan_files`**: Paths of files whose deletion from disk failed, kept so the upload service can retry cleanup.

---

## Features List

| Feature | Description | Team Member(s) |
| :--- | :--- | :--- |
| **Authentication & OAuth 2.0** | Email/password signup & login, Google OAuth 2.0 login, onboarding, RS256 JWT cookies, and token blacklisting on logout. | *Tibarike* |
| **Two-Factor Authentication (2FA)** | Email OTP verification for `admin`/`superadmin` accounts and optional 2FA toggle for users. | *Tibarike* |
| **Interactive Pharmacy & Guard Map** | Mapcn(MapLibre GL) map displaying nearby pharmacies, *pharmacies de garde* (`JOUR`, `NUIT`, `24_HEURES`). | *Ihamani* |
| **Medication Search Engine** | Search medications by commercial name, category, verified status, and geographical region and city of pharmacies that have them in stock. | *oessoufi* |
| **Pharmacy Inventory & Bulk Import/Export** | Pharmacist dashboard to list/unlist medications, update stock quantities with debounced inputs, bulk delete, and import/export stock via CSV or Excel. | *Ihamani* |
| **Working Hours & Guard Scheduling** | Pharmacists can configure morning/evening standard hours and schedule upcoming guard duties, dynamically reflected on the public "Open Pharmacies" page. | *Ihamani* |
| **Stock Status Watchers & Real-Time Alerts** | Clients can subscribe to medications at a pharmacy; when a watched medication changes status out of stock, about to run out, or in stock the `dashboard` service triggers `notifications` to push live Socket.IO alerts. | *Khoukouj* |
| **Real-Time WebSocket Chat** | Live 1-on-1 messaging between patients and pharmacies with online/offline presence indicators, unread counters, read receipts, message deletion, and file/image attachments. | *ayel-arr* |
| **File Upload & Quota Management** | avatar and chat file uploads validated MIME checks and enforced against a 30 MB per-user storage quota. | *ayel-arr* |
| **Admin & Superadmin** | Approve/reject pharmacy registrations, verify/add medications, manage users and admins, view number of pharmacies by regions and cities and listed products charts and export CSV analytics that follows the selected chart filters. | *Tibarike, Ihamani* |
| **GDPR Data Privacy Suite** | Users can request a full export of their personal data or request permanent account & file deletion directly from their profile settings. | *Ihamani* |

---

## Modules

### Point Calculation Summary
- **Mandatory Modules (14 points)**:
  - **Major Modules**: $3 \times 2\text{ pts} = 6\text{ pts}$
  - **Minor Modules**: $8 \times 1\text{ pt} = 8\text{ pts}$
- **Bonus Modules (3 points)**:
  - **Major Modules**: $1 \times 2\text{ pts} = 2\text{ pts}$
  - **Minor Modules**: $1 \times 1\text{ pt} = 1\text{ pt}$
- **TOTAL**: **17 points** (**Mandatory**: $14\text{ pts}$ | **Bonus**: $3\text{ pts}$)

#### Mandatory — Major Modules (2 points each — 6 points)

| # | Category | Module Name | Points | Team Member(s) |
| :-: | :--- | :--- | :---: | :--- |
| 1 | Web | **Framework for frontend + backend** (`Next.js` + `NestJS` / `FastAPI` / `Express`) | 2 | *All the team* |
| 2 | Real-Time | **WebSockets (real-time)** (Live chat, real-time notifications & live admin events) | 2 | *ayel-arr, Khoukouj* |
| 3 | User Management & Security | **Advanced permissions system** (Multi-role: `client`, `pharmacy`, `admin`, `superadmin`) | 2 | *All the team* |
| | | **Subtotal (Mandatory Majors)** | **6 pts** | |

#### Mandatory — Minor Modules (1 point each — 8 points)

| # | Category | Module Name | Points | Team Member(s) |
| :-: | :--- | :--- | :---: | :--- |
| 1 | Database | **ORM** (`Prisma ORM` & `SQLAlchemy`) | 1 | *All the team* |
| 2 | Search & Navigation | **Advanced search** (filters, sorting & pagination) | 1 | *oessoufi* |
| 3 | Authentication | **OAuth 2.0** (Google OAuth 2.0) | 1 | *Tibarike* |
| 4 | Security | **2FA** (Two-Factor Authentication via email OTP) | 1 | *Tibarike* |
| 5 | Privacy | **GDPR** (Personal data export & account deletion workflows) | 1 | *Ihamani* |
| 6 | Data Management | **Data export/import** (Bulk CSV & Excel stock import/export and analytics CSV export) | 1 | *Ihamani* |
| 7 | File System | **File upload** (Secure file/avatar upload with MIME verification & storage quota tracking) | 1 | *ayel-arr* |
| 8 | Web / UI | **Custom-made design system** (Reusable components, custom color palette, typography & icons) | 1 | *All the team* |
| | | **Subtotal (Mandatory Minors)** | **8 pts** | |

#### Bonus Modules (3 points)

| # | Type | Category | Module Name | Points | Team Member(s) |
| :-: | :-: | :--- | :--- | :---: | :--- |
| 1 | Major | Data & Analytics | **Advanced analytics dashboard** (interactive charts, real-time updates, per-chart date ranges & filters, CSV export that follows the selected filters) | 2 | *Tibarike, Ihamani* |
| 2 | Minor | Web / Compatibility | **Support for additional browsers** (Mozilla Firefox & Brave, besides Google Chrome) | 1 | *All the team* |
| | | | **Subtotal (Bonus)** | **3 pts** | |

---

### Module Justifications & Implementation Details

#### Mandatory — Major Modules

1. **Framework for Frontend + Backend (2 pts)**:
   - *Justification*: Using modern, strongly-typed frameworks accelerates development, enforces structured architecture, and provides built-in security and validation primitives.
   - *Implementation*: The frontend is built with **Next.js** (App Router), **React**, and **Tailwind CSS** (`frontend/`). The backend uses **NestJS** (`auth`, `admin`, `dashboard`), **Express** with TypeScript (`home`, `search`, `profiles`, `notifications`), and **FastAPI** with Python (`chatapp`, `upload`).

2. **WebSockets — Real-Time Communication (2 pts)**:
   - *Justification*: Instant communication between patients and pharmacists, as well as live stock-alert notifications and real-time admin dashboard updates, require persistent bi-directional connections.
   - *Implementation*: Implemented via native **FastAPI WebSockets** (`/api/chatapp/ws`) in `services/chatapp` for real-time messaging, read receipts, online presence, and message deletions, alongside **Socket.IO** servers in `services/notifications` (`/api/notifications/socket.io`) and `services/admin` (`/api/admin/socket.io`).

3. **Advanced Permissions System (2 pts)**:
   - *Justification*: The platform serves four distinct actors (`client`, `pharmacy`, `admin`, `superadmin`) with strict boundaries on data access and administrative actions.
   - *Implementation*: Enforced at multiple layers: Next.js edge/server proxy middleware (`frontend/proxy.ts`) for route protection, custom NestJS/Express/FastAPI role guards verifying RS256 JWT claims, pharmacy onboarding status checks (`accepted` vs `pending`), and superadmin-only privileges for managing admins.

#### Mandatory — Minor Modules

1. **ORM (1 pt)**:
   - *Justification*: Prevents SQL injection, provides type-safe database queries, and simplifies relational joins across 15 PostgreSQL tables.
   - *Implementation*: **Prisma ORM** is used across all TypeScript/Node.js services (`auth`, `admin`, `dashboard`, `home`, `search`, `profiles`, `notifications`), and **SQLAlchemy** is used in the Python FastAPI services (`chatapp`, `upload`).

2. **Advanced Search — Filters, Sort & Pagination (1 pt)**:
   - *Justification*: Users must quickly locate specific medications across thousands of records using multiple criteria.
   - *Implementation*: Implemented in `services/search` (and in the pharmacist stock page of `services/dashboard`): search by product name or category, filters (in stock, verified, region, city), price sorting (ascending / descending) and server-side pagination with URL-synced state.

3. **OAuth 2.0 (1 pt)**:
   - *Justification*: Allows frictionless, secure sign-in using existing Google accounts without manually managing passwords.
   - *Implementation*: Implemented in `services/auth` using `passport-google-oauth20` (`/api/auth/auth/google` and `/api/auth/auth/google/callback`), seamlessly linking to the user/pharmacy onboarding flow (`temporary_users`).

4. **Two-Factor Authentication — 2FA (1 pt)**:
   - *Justification*: Protects sensitive administrative and user accounts with a second verification factor upon login.
   - *Implementation*: Implemented in `services/auth` using 6-digit OTP codes and a 5-minute 2FA session JWT (token_2fa) delivered via SMTP (`nodemailer`), mandatory for `admin`/`superadmin` accounts and configurable for standard users.

5. **GDPR Compliance (1 pt)**:
   - *Justification*: Ensures users retain full ownership and control over their personal data in compliance with privacy regulations.
   - *Implementation*: Implemented in `services/admin`, allowing users to request a PDF export of their personal/profile data sent to their email address or schedule permanent deletion of their account and associated files 14 days after the request (with email confirmation).

6. **Data Export / Import (1 pt)**:
   - *Justification*: Pharmacists managing hundreds of medications need bulk spreadsheet import/export capabilities, and admins need downloadable analytics reports.
   - *Implementation*: Built in `services/dashboard` using `exceljs` and `fast-csv` to support bulk CSV/XLSX stock import and export, as well as CSV analytics export in the admin portal.

7. **File Upload (1 pt)**:
   - *Justification*: Supports user/pharmacy avatars and rich media/document sharing in patient-pharmacist chat while preventing abuse or disk exhaustion.
   - *Implementation*: Built in `services/upload` with FastAPI, validating binary magic bytes, storing files asynchronously, and enforcing a 30 MB per-user quota tracked in `users_storage`.

8. **Custom-Made Design System (1 pt)**:
   - *Justification*: Maintaining visual consistency, accessibility, and responsive behavior across client, pharmacist, and administrator portals requires a unified design language and reusable UI building blocks.
   - *Implementation*: Built in `frontend/` using **Tailwind CSS** with custom CSS theme tokens in `app/globals.css`:
     - **Color Palette**: Custom healthcare theme variables (`--primary: #059669`, `--secondary: #81f5b9`, `--tertiary: #064E3B`, `--background: #f8fafc`, `--foreground: #0f172a`, `--text-primary`, `--text-secondary`, `--text-accent`, `--text-caption`, and `--borders: #bfc1c7`).
     - **Typography**: Dual-font hierarchy configured in `app/fonts.tsx` and `app/layout.tsx` combining **Poppins** (`400`, `600`, `700`) for headings, modals, and navigation with **Inter** (`--font-sans`) for body copy, tables, and form controls.
     - **Icons**: Standardized iconography across the platform using **Material Symbols**, **Lucide Icons** (`lucide-react`), and **React Icons** (`react-icons`).
     - **15+ Reusable Components**: Includes `DashTile` (`components/DashTitle.tsx`), `Template` (`components/Template.tsx`), `DropDown` (`components/Dropdown.tsx`), `ConfirmationModal` (`components/Deleteconfirmemodal.tsx`), `SideBar` (`components/SideBar.tsx`), `NavLink` (`components/nav_comps/nav_link.tsx`), `MobileBottomNav` (`components/nav_comps/mobile_bottom_nav.tsx`), `MobileTopBar` (`components/nav_comps/mobile_top_bar.tsx`), `SideLogo` (`components/nav_comps/Logo.tsx`), `Nav` (`components/Nav.tsx`), `SearchBar` (`components/Searchbar.tsx`), `Notif` (`components/Notif.tsx`), `ProfileMenu` (`components/profileMenu.tsx`), `Avatar` uploader (`components/avatar.tsx`), loading skeletons (`components/skeletons.tsx`), and `Footer` (`components/Footer.tsx`).

#### Bonus Modules

1. **Advanced Analytics Dashboard (Major — 2 pts)**:
   - *Justification*: Platform administrators need actionable insights into medication stock distribution, regional pharmacy coverage, and platform growth.
   - *Implementation*: Implemented in `services/admin` and rendered in the frontend (`app/admin/analytics`) using **Recharts**: four charts (listed products over time, users by role, pharmacies by region, pharmacies by city), each with its own filter window (date range plus status / stock / verified / region filters), live updates over Socket.IO, and a CSV export that applies the same per-chart filters.

2. **Support for Additional Browsers (Minor — 1 pt)**:
   - *Justification*: Patients and pharmacists access healthcare platforms from diverse environments and browser engines, requiring consistent UI/UX and feature parity across browsers.
   - *Implementation*: Tested and verified across **Google Chrome**, **Mozilla Firefox**, and **Brave**:
     - **Single-Origin Reverse Proxy (`Nginx` HTTPS)**: Routing all frontend pages, REST APIs (`/api/*`), and WebSockets (`wss://`) through a single origin (`https://localhost:3000`) ensures `access_token` cookies are treated as first-party cookies, avoiding third-party cookie blocking in **Firefox Enhanced Tracking Protection (ETP)** and **Brave Shields**.
     - **Cross-Browser Styling & Components**: Built with **Tailwind CSS** (`@tailwindcss/postcss`), standard Flexbox/Grid layouts, and accessible UI primitives (`@base-ui/react`, `react-aria-components`, `react-datepicker`) for consistent rendering across Chrome, Brave, and Mozilla Firefox.
     - **Standardized Web APIs**: Uses standard `WebSocket`, `Socket.IO`, `IndexedDB` (`idb` with graceful network fallback), and `WebGL2` (`maplibre-gl`) APIs.
   - *Documented Browser-Specific Limitations*:
     - **Geolocation on Mozilla Firefox (Linux)**: `navigator.geolocation` in Firefox on Linux relies on the OS service; if disabled on the host machine or blocked by the user, `/open_pharmacies` gracefully falls back to the default city (`Agadir`).

---

## Individual Contributions

Below is a detailed breakdown of each team member's contributions, the specific backend services, frontend pages, and modules they implemented, and the technical challenges they overcame during development.

### 1. `ihamani`
- **Infrastructure, Database**:
  - **Docker & Containers (`docker-compose.yaml`, `Makefile`, `Dockerfiles`)**: Designed the multi-container distributed architecture across the isolated `trans` bridge network, per-service `.env` isolation, persistent volumes, and automated RSA keypair generation (`tools/keys.sh`).
  - **Nginx TLS Reverse Proxy (`tools/nginx/nginx.conf`, `tools/nginx/dockerfile`)**: Configured the single-origin HTTPS entrypoint (`https://localhost:3000`, `TLSv1.2`/`TLSv1.3`)
  - **Database Schema (`db/init.sql`)**: Designed and authored the complete PostgreSQL 15 relational schema (15 tables, custom `ENUM` types, foreign key cascade rules, composite unique constraints).
- **Services & Backend Components**:
  - **Dashboard Service (`services/dashboard`)**: Designed and implemented the NestJS pharmacist backend, including overview stats, inventory management (`listed_products` CRUD, stock quantity updates), bulk CSV & Excel stock import/export (`fast-csv`, `exceljs`), standard weekday working hours configuration (`pharmacy_standard_hours`), and guard duty shift scheduling (`pharmacy_guards`).
  - **GDPR Endpoints (`services/admin`)**: Implemented the GDPR personal data PDF export and scheduled account deletion endpoints, with email confirmation.
  - **Open Pharmacies Now Endpoints**: Implemented the open pharmacies logic using the `Africa/Casablanca` timezone.
- **Frontend Pages & Components (`frontend/`)**:
  - **Pharmacy Dashboard Frontend (`/dashboard/*`)**: Built the pharmacist portal UI, including medication stock management table with debounced quantity updates, bulk CSV/XLSX import/export modals, search with filters for listed products, working hours editor, and guard duty calendar.
  - **Open Pharmacies Now Page (`/open_pharmacies`)**: Built the interactive open pharmacies discovery page featuring the **MapLibre GL (`mapcn`)** interactive map.
- **Challenges Faced & How They Were Overcome**:
  - *Single-Origin HTTPS & WebSocket Routing Across 9 Services*: Routing Next.js SSR, REST APIs, Socket.IO, and native FastAPI WebSockets without CORS or third-party cookie issues across Chrome, Firefox, and Brave was solved by placing all containers behind an Nginx TLS reverse proxy on port `3000` with dedicated `/api/<service>/` location blocks and `Upgrade`/`Connection` headers.
  - *Timezone-Accurate Open Pharmacy Queries*: Determining whether a pharmacy is open right now required combining two different schedules (weekday morning/evening `TIME` ranges and date-specific `JOUR`/`NUIT`/`24_HEURES` guard shifts) across container UTC clocks and Moroccan local time (`Africa/Casablanca`). This was solved by normalizing current timestamps to `Africa/Casablanca` time and constructing composite Prisma `OR` queries that evaluate both standard hours and active guard shifts in a single database query.

---

### 2. `tibarike`
- **Services & Backend Components**:
  - **Auth Service (`services/auth`)**: Architected and implemented the NestJS authentication service, including user & pharmacy registration, Google OAuth onboarding (`temporary_users`), login, startup superadmin initialization, RS256 asymmetric JWT signing (`access_token`, `onboarding_token`, and `token_2fa` in `HttpOnly` and `secure` cookies), logout blacklisting (`blacklisted_tokens`) in database and Redis caching, **Google OAuth 2.0** (`passport-google-oauth20`), **Two-Factor Authentication (2FA)** via 6-digit email OTP, and password recovery flows via SMTP (`nodemailer`).
  - **Admin Service (`services/admin`)**: Built the NestJS administrative service, including pharmacy registration verification (with email notifications), national medication catalog CRUD, user/admin role management (`admin` vs. `superadmin` guards), platform-wide analytics, and real-time **Socket.IO** admin event broadcasting.
- **Frontend Pages & Components (`frontend/`)**:
  - **Auth Frontend (`app/(auth)/*`, `app/login-admin/*`)**: Built the login, client/pharmacy signup, Google OAuth onboarding, 2FA OTP verification pages (/login/2fa and /login-admin/2fa), forgot/reset password pages, and the Next.js route-protection proxy middleware (`frontend/proxy.ts`).
  - **Admin Portal Frontend (`app/admin/*`)**: Built the administrative dashboard UI, including live KPI cards, regional and stock distribution charts (`recharts`), pharmacy moderation queues, medication catalog management modals, and user/admin management tables.
- **Challenges Faced & How They Were Overcome**:
  - *Decentralized JWT Verification with Token Revocation*: Sharing authentication state across 9 polyglot services (NestJS, Express, and Python FastAPI) without querying the `auth` container on every request was solved by using **RS256 asymmetric RSA keys**—`auth` signs JWTs with `private-key.pem` while all other services independently verify signatures using `public-key.pem`, paired with Redis/DB `blacklisted_tokens` and `change_role` checks for revoked sessions.
  - *Google OAuth User Onboarding*: Because Google OAuth only provides basic profile fields, a `temporary_users` staging table and onboarding token flow were introduced to seamlessly bridge OAuth sign-in with role-specific registration. 

---

### 3. `khoukouj`
- **UI/UX Design & Visual Identity**:
  - **Platform UI/UX Design**: Led the overall user interface and user experience design across the **PharmInfo** platform—defining the healthcare color palette, typography, responsive layouts, component styling guidelines, and consistent visual identity across client, pharmacist, and administrator views.
- **Services & Backend Components**:
  - **Profiles Service (`services/profiles`)**: Implemented the Express 5 TypeScript profile management service, including client and pharmacy profile retrieval, Zod-validated profile updates, 2FA toggle, password change workflows, and avatar synchronization.
  - **Notifications Service (`services/notifications`)**: Built the Express 5 + **Socket.IO** real-time notification service, managing `product_watchers` subscriptions (clients watching medications at specific pharmacies), persisting notification records, exposing unread counts and read-state management, and pushing live Socket.IO alerts when the `dashboard` service triggers stock-status updates.
- **Frontend Pages & Components (`frontend/`)**:
  - **Profiles Frontend (`app/profile/*`)**: Built the user and pharmacy profile settings pages, including avatar upload integration, personal/pharmacy metadata forms, password update modals, 2FA toggle, and GDPR data export and account deletion triggers.
  - **Notifications Frontend**: Built the real-time notification bell component, live Socket.IO listener integration, and notification history dropdown/view.
  - **Contact Us Page (`app/contact`)**: Designed and implemented the Contact Us page.
- **Challenges Faced & How They Were Overcome**:
  - *Cross-Service Stock Event Delivery*: When a pharmacist updates stock in `services/dashboard`, subscribed clients connected to `services/notifications` needed instant alerts without tight coupling between services. This was solved by designing an internal authenticated endpoint (`INTERNAL_SECRET_NOTIF`) from `dashboard` to `notifications`, which queries `product_watchers`, writes to the `notifications` table, and emits targeted Socket.IO events to connected user rooms.

---

### 4. `ayel-arr`
- **Services & Backend Components**:
  - **Chat Service (`services/chatapp`)**: Designed and implemented the asynchronous Python **FastAPI** WebSocket service (`SQLAlchemy 2.0 Async`, `asyncpg`), handling 1-on-1 client-to-pharmacy conversations, real-time WebSocket message routing (`/ws`), online/offline presence tracking, unread message counters, read receipts, message deletion requests, and message types (`chat`, `image`, `application`, `delete_request`).
  - **Upload Service (`services/upload`)**: Built the Python **FastAPI** file & media service, implementing asynchronous file streaming (`aiofiles`), binary MIME magic-byte inspection (`python-magic`), avatar and chat attachment storage, internal user-file cleanup hooks (`DELETE_USERS_FILES_KEY`), and strict per-user storage quota tracking (`30 MB` limit tracked in `users_storage`).
- **Frontend Pages & Components (`frontend/`)**:
  - **Chat Frontend (`app/chat/*`)**: Built the real-time chat interface for both patients and pharmacists, including conversation sidebars, live WebSocket connection management with automatic reconnection, client-side `IndexedDB` message caching (`idb`), read receipt indicators, and inline image/PDF attachment previews.
  - **Terms of Use Page (`app/terms-of-use`)**: Created and styled the platform Terms of Use page.
- **Challenges Faced & How They Were Overcome**:
  - *Preventing Malicious File Uploads & Enforcing Storage Quotas*: Relying on browser-supplied file extensions or `Content-Type` headers is insecure and vulnerable to disguised script uploads (XSS). This was overcome by inspecting raw file headers in memory with `python-magic` against a strict MIME allowlist and atomically tracking byte usage in the `users_storage` table before committing files to disk.
  - *WebSocket State Synchronization & Offline Resilience*: Keeping unread counts, read receipts, and message deletions synchronized across multiple tabs and slow connections was solved by combining typed WebSocket event frames (`chat`, `image`, `application`, `read`, `delete_message`) with local `IndexedDB` caching and graceful API fallback when browser storage is restricted.

---

### 5. `oessoufi`
- **Services & Backend Components**:
  - **Home Service (`services/home`)**: Built the Express 5 TypeScript landing-page service, providing listed products and verified pharmacies counts, and the form endpoint to create a pharmacy for pharmacy users.
  - **Search & Product Service (`services/search`)**: Designed and implemented the Express 5 search and medication discovery service, supporting medication search (by commercial name or category), filters by verified and in-stock status, filters by city and region, and price sorting with server-side pagination.
- **Frontend Pages & Components (`frontend/`)**:
  - **Home Page Frontend (`app/(home)/page.tsx`) & Navbar Search (`components/Searchbar.tsx`)**: Built the main landing page (hero section, live verified pharmacies and listed medications counters, pharmacy onboarding actions, and feature/navigation sections) and the global navbar medication search bar.
  - **Search & Products Frontend (`app/products/*`)**: Built the medication search page, multi-criteria filter panels (city/region, verified, and in-stock status), price sorting, and paginated results cards.
  - **Privacy Policy Page (`app/privacy-policy`)**: Designed and implemented the platform Privacy Policy page detailing data usage and GDPR rights.
- **Challenges Faced & How They Were Overcome**:
  - *Combining Multi-Criteria Filters with Many Products at the Same Price*: Filtering medications that are currently in stock at accepted pharmacies while simultaneously filtering by city/region and sorting caused pagination inconsistencies across equal-priced items; this was solved by introducing a deterministic tiebreaker sorting by `id`.

---

## Resources

### Documentation & References
- **Next.js Documentation**: [https://nextjs.org/docs](https://nextjs.org/docs)
- **NestJS Documentation**: [https://docs.nestjs.com](https://docs.nestjs.com)
- **FastAPI Documentation**: [https://fastapi.tiangolo.com](https://fastapi.tiangolo.com)

- **Prisma ORM Documentation**: [https://www.prisma.io/docs](https://www.prisma.io/docs)

- **SQLAlchemy Async Documentation**: [https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)

- **PostgreSQL 15 Documentation**: [https://www.postgresql.org/docs/15/](https://www.postgresql.org/docs/15/)

- **Socket.IO Documentation**: [https://socket.io/docs/v4/](https://socket.io/docs/v4/)

- **MapLibre GL JS Documentation**: [https://maplibre.org/maplibre-gl-js/docs/](https://maplibre.org/maplibre-gl-js/docs/)

- **Nginx Reverse Proxy & WebSocket Proxying**: [https://nginx.org/en/docs/http/websocket.html](https://nginx.org/en/docs/http/websocket.html)

- **CSV Parsing using fast-csv**: [https://ssojet.com/parse-and-generate-formats/parse-and-generate-csv-in-nestjs#integrating-csv-handling-into-nestjs-services](https://ssojet.com/parse-and-generate-formats/parse-and-generate-csv-in-nestjs#integrating-csv-handling-into-nestjs-services)

- **ExcelJS usage**: [https://github.com/exceljs/exceljs#reading-csv](https://github.com/exceljs/exceljs#reading-csv)

- **shadcn components**: [https://ui.shadcn.com](https://ui.shadcn.com)

- **material symbol icons**: [https://fonts.google.com/icons](https://fonts.google.com/icons)

### How AI Was Used in This Project
In accordance with the 42 curriculum guidelines, AI tools were used in the following areas:
- **Documentation (`README.md`)**:
   - Assisted in structuring the project documentation, generating the Mermaid Entity-Relationship diagram from `db/init.sql`, and helping with formatting and grammar errors.
