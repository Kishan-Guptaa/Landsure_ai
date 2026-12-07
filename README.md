# LandSure AI — Intelligent Land Record Digitization & Validation Platform

<div align="center">

![LandSure AI Banner](https://img.shields.io/badge/Status-Production%20Ready-059669?style=for-the-badge)
![Next.js 16](https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Prisma](https://img.shields.io/badge/Prisma-v6-2D3748?style=for-the-badge&logo=prisma)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb)

**Next-Generation Cadastral Intelligence, Automated Validation & Human-in-the-Loop Title Verification for Revenue Departments, Land Registries, and District Collectorates.**

</div>

---

## 💡 Project Idea & Problem Statement

### The Problem
Across state revenue departments and tehsil land offices, legacy land records—such as **Khasra/Khatauni** (Record of Rights), **Sale Deeds**, **Patta Certificates**, and **Mutation Registers**—often exist as scanned images, aging paper registers, or inconsistent manual entries. This creates severe bottlenecks:
- **Slow Manual Digitization**: Operators manually transcribing regional/bilingual documents leads to typographical errors in critical identifiers like Khata numbers, Khasra plot numbers, and land area.
- **Title Disputes & Data Defects**: Missing administrative hierarchies, invalid land area ceilings, or duplicate Khasra registrations within the same village often go unnoticed until litigation arises.
- **Lack of Accountability**: Without a tamper-evident audit trail, it is hard to trace who digitized, edited, or approved a land record modification.

### The LandSure AI Solution
**LandSure AI** solves this by bridging **automated AI/OCR document intelligence** with **human-in-the-loop statutory verification**:
1. **Ingest & Digitize**: Data Entry Operators upload scanned land documents (`PDF`, `JPG`, `JPEG`, `PNG`) with regional context hints (State, District, Tehsil, Village).
2. **Extract with Confidence Scoring**: A decoupled OCR engine (`IOcrEngine`) extracts structured fields (Owner Name, Father/Spouse Name, Khasra, Khata, Area, Classification, Registration No.) and assigns per-field confidence percentages (`0–100%`), flagging any field below `85%`.
3. **Automate Cadastral Validation**: Every extracted or edited record passes through a deterministic rule engine that scores integrity (`0–100%`) and flags `ERROR`, `WARNING`, or `INFO` issues (missing attributes, invalid area, non-standard Khasra format, duplicate parcel, or low OCR confidence).
4. **Human-Assisted Verification**: Verification Officers (e.g., SDMs) review pending records in a dedicated Verification Center—comparing original extracted OCR streams with structured fields—before issuing **Approved**, **Rejected**, or **Needs Correction** decisions with mandatory remarks.
5. **Immutable Audit & Live Alerts**: Every login, ingestion, edit, and verification decision is persisted in an `AuditLog` table and dispatched as in-app `Notification` alerts.

---

## 🔄 End-to-End System Flow

### 1. High-Level Workflow Pipeline

```mermaid
flowchart LR
    A[1. Document Upload<br/>PDF / JPG / PNG + Geo Hints] --> B[2. OCR Engine<br/>POST /api/ocr/process]
    B --> C[3. Automated Validation<br/>Rule Engine & Confidence Gate]
    C --> D[4. Operator Review<br/>Edit Low-Confidence Fields]
    D -->|Save Draft| E[(DRAFT<br/>LandRecord DB)]
    D -->|Submit| F[(PENDING_VERIFICATION<br/>Verification Queue)]
    F --> G[5. Officer Inspection<br/>Verification Center / Record Detail]
    G -->|Approve| H[VERIFIED<br/>+ AuditLog + Notification]
    G -->|Request Correction| I[NEEDS_CORRECTION<br/>+ Officer Remarks]
    G -->|Reject| J[REJECTED<br/>+ AuditLog + Notification]
```

### 2. Authentication & Role-Based Routing Flow

```mermaid
sequenceDiagram
    actor User
    participant Login as /login
    participant API as POST /api/auth/login
    participant DB as Prisma (User & AuditLog)
    participant App as Dashboard Routes

    User->>Login: Enter email & password (or pick demo profile)
    Login->>API: Submit credentials
    API->>DB: Verify active user & bcrypt passwordHash
    DB-->>API: User record + Role
    API->>DB: Update lastLoginAt & write USER_LOGIN AuditLog
    API-->>Login: Set HTTP-only JWT cookie (landsure_token, 7d)
    alt Role == ADMIN
        Login->>App: Redirect to /dashboard (Full Access)
    else Role == VERIFICATION_OFFICER
        Login->>App: Redirect to /dashboard/verification
    else Role == DATA_ENTRY_OPERATOR
        Login->>App: Redirect to /dashboard/upload
    end
```

### 3. Step-by-Step User Journey Across Roles

1. **Public Entry (`/`)**:
   - Visitors see the LandSure AI SaaS landing page highlighting the core pipeline, live validation preview card, governance/security guarantees, and pre-seeded demo credentials.
2. **Authentication (`/login`, `/register`, `/forgot-password`)**:
   - Users sign in with department credentials via `POST /api/auth/login` (or register new staff via `POST /api/auth/register`).
   - Authentication issues an HTTP-only `landsure_token` JWT cookie valid for 7 days and logs `USER_LOGIN` in the audit trail.
   - Sidebar navigation (`src/app/dashboard/layout.tsx`) dynamically filters visible pages based on the authenticated user's role (`ADMIN`, `VERIFICATION_OFFICER`, `DATA_ENTRY_OPERATOR`).
3. **Document Ingestion & OCR (`/dashboard/upload`)**:
   - **Step 1 (Document Upload)**: Operator uploads a land document and supplies State, District, Tehsil, Village, and Document Type (`KHASRA_KHATAUNI`, `SALE_DEED`, `PATTA_CERTIFICATE`, `MUTATION_REGISTER`, `SURVEY_SETTLEMENT`).
   - **Step 2 (OCR Extraction)**: Calls `POST /api/ocr/process`, which invokes `ocrEngine.processDocument(...)` (`src/lib/ocr.ts`) and immediately evaluates `validateLandRecord(...)` (`src/lib/validation.ts`).
   - **Step 3 (Review & Edit)**: Displays the raw OCR text stream side-by-side with editable form fields, per-field confidence indicators, and automated validation warnings.
   - **Step 4 (Persist)**: Operator clicks **Save Draft** (`status: DRAFT`) or **Submit for Verification** (`status: PENDING_VERIFICATION`), calling `POST /api/records`, which creates the `LandRecord`, `UploadedDocument`, `ExtractedData`, `ValidationResult`, and `AuditLog` rows atomically and redirects to `/dashboard/records/[id]`.
4. **Searchable Cadastral Repository (`/dashboard/records` & `/dashboard/records/[id]`)**:
   - Supports full-text search across owner name, Khasra number, Khata number, village, district, and record number, plus dropdown filters for status, district, and land type with pagination (`GET /api/records`).
   - Opening a record (`/dashboard/records/[id]`) shows the record header, automated validation score banner, editable attributes, verification decision history, immutable audit trail, and original OCR extract side-by-side.
   - Editing any field triggers `PATCH /api/records/[id]`, which automatically re-runs `validateLandRecord(...)` and updates `ValidationResult` + `AuditLog`.
5. **Officer Verification Queue (`/dashboard/verification`)**:
   - Lists all `PENDING_VERIFICATION` records with confidence indicators.
   - Officers (`ADMIN` or `VERIFICATION_OFFICER`) inspect extracted details, enter statutory remarks, and click **Approve & Validate Title**, **Request Operator Correction**, or **Reject Record**.
   - Triggers `PATCH /api/records/[id]`, creating a `Verification` entry, appending an `AuditLog` record, updating `LandRecord.status`, and sending a `Notification` back to the operator who uploaded the record.
6. **Executive Overview, Analytics, User Management & Audit (`/dashboard`, `/dashboard/analytics`, `/dashboard/users`, `/dashboard/audit`, `/dashboard/settings`)**:
   - **Dashboard & Analytics**: Aggregate live KPIs, monthly velocity line charts, status ratio pie charts, and district/land-type bar charts powered by `GET /api/analytics`.
   - **Officer Directory (`/dashboard/users`)**: Admin-only console (`GET/POST/PATCH /api/users`) to add staff, assign roles, inspect last login timestamps, and activate/deactivate accounts.
   - **Audit Trail (`/dashboard/audit`)**: Searchable, action-filterable compliance journal (`GET /api/audit`).

---

## 🗄️ Database Architecture (`prisma/schema.prisma`)

LandSure AI uses **MongoDB** via **Prisma ORM** (`provider = "mongodb"` with `@db.ObjectId` primary and foreign keys) across 8 collections:

```mermaid
erDiagram
    User ||--o{ LandRecord : "uploads (createdBy)"
    User ||--o{ Verification : "reviews (officer)"
    User ||--o{ AuditLog : "triggers"
    User ||--o{ Notification : "receives"
    LandRecord ||--o{ UploadedDocument : "has"
    LandRecord ||--o| ExtractedData : "produces"
    LandRecord ||--o| ValidationResult : "evaluates"
    LandRecord ||--o{ Verification : "undergoes"
    LandRecord ||--o{ AuditLog : "tracks"
    LandRecord ||--o{ Notification : "references"
```

| Model | Purpose | Key Fields & Relations |
| :--- | :--- | :--- |
| **`User`** | Staff accounts & RBAC | `email`, `passwordHash`, `role` (`ADMIN`, `VERIFICATION_OFFICER`, `DATA_ENTRY_OPERATOR`), `department`, `designation`, `active`, `lastLoginAt` |
| **`LandRecord`** | Central cadastral parcel | `recordNumber` (e.g. `LR-2026-0001`), `ownerName`, `relativeName`, `khasraNumber`, `khataNumber`, `state`, `district`, `tehsil`, `village`, `landArea`, `areaUnit`, `landType`, `status`, `confidenceScore` |
| **`UploadedDocument`** | Source scan metadata | `fileName`, `fileSize`, `fileType`, `fileUrl`, `documentType`, `ocrStatus`, `rawOcrText`, linked to `LandRecord` |
| **`ExtractedData`** | OCR output snapshot | `rawFields` (JSON), `fieldConfidences` (JSON), `normalizedData` (JSON), `extractionModel`, `processingTimeMs` |
| **`ValidationResult`** | Automated rule outcome | `overallStatus` (`PASSED`, `WARNING`, `FAILED`), `score` (`0–100`), `issuesJson` (JSON), `checksCompleted` (JSON) |
| **`Verification`** | Officer review decision | `officerId`, `action` (`APPROVED`, `REJECTED`, `CORRECTION_REQUESTED`), `remarks`, `corrections` |
| **`AuditLog`** | Compliance event trail | `userId`, `userName`, `action`, `recordId`, `recordNumber`, `details`, `ipAddress`, `createdAt` |
| **`Notification`** | In-app user alerts | `userId`, `title`, `message`, `type`, `read`, `linkUrl`, `recordId` |

---

## 🧠 Core Backend Engines Explained

### 1. Decoupled OCR Service (`src/lib/ocr.ts`)
- Built around the `IOcrEngine` interface (`processDocument(fileBuffer, fileName, mimeType, hints)`), cleanly separating document parsing from the rest of the application.
- The current `MockOcrEngine` simulates realistic Indian revenue extracts (Khatauni, Sale Deed, Patta) with regional metadata, raw Hindi/English bilingual OCR streams, and per-field confidence scores (`fieldConfidences`).
- Fields scoring under `85%` are automatically added to `lowConfidenceFields` so operators and verification officers know where to focus.
- **Production Integration**: Implement `IOcrEngine` with AWS Textract, Google Cloud Vision, Azure AI Document Intelligence, or Tesseract and swap the exported `ocrEngine` singleton without touching any API routes or UI pages.

### 2. Automated Cadastral Validation Engine (`src/lib/validation.ts`)
`validateLandRecord()` runs 6 deterministic checks on every new or edited record:
1. **Mandatory Fields Check** (`ERROR`): Ensures `ownerName` (≥ 3 chars), `khasraNumber`, and `khataNumber` exist.
2. **Administrative Geo-Hierarchy** (`ERROR`): Verifies `state`, `district`, `tehsil`, and `village` are all present.
3. **Land Area Sanity & Ceiling Limits** (`ERROR` / `WARNING`): Rejects `landArea <= 0`; flags parcels exceeding `500` units as unusually large.
4. **Khasra Notation Format** (`WARNING`): Checks standard numeric/sub-division format (e.g., `142` or `142/1`).
5. **Duplicate Land Parcel Detection** (`WARNING`): Flags when `existingKhasraCount > 1` within the same village.
6. **OCR Confidence Tolerance** (`WARNING` / `INFO`): Flags `confidenceScore < 80%` and lists individual `lowConfidenceFields`.

**Scoring Formula**: Starts at `100`, subtracting `25` per `ERROR`, `10` per `WARNING`, and `2` per `INFO` (clamped between `10` and `100`). Any `ERROR` yields `FAILED`; zero errors with warnings yields `WARNING`; otherwise `PASSED`.

### 3. Auth, Audit & Notification Helpers (`src/lib/auth.ts`, `src/lib/audit.ts`)
- `auth.ts`: Uses **inbuilt authentication** (`INBUILT_USERS` + runtime registration registry) with 7-day HTTP-only JWT cookies (`landsure_token`), `getSession()`, and `requireAuth(allowedRoles)` RBAC guards—allowing login and session validation without requiring a database query.
- `audit.ts`: Provides fault-tolerant `logAuditTrail(...)` and `createNotification(...)` helpers used across record CRUD, user management, and verification routes.

---

## ✨ Design System & Tech Stack

- **Framework**: Next.js 16.4 (App Router) & React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), Plus Jakarta Sans (UI & headings), JetBrains Mono (revenue IDs, Khasra/Khata codes, timestamps)
- **Color Palette**: Clean `#F8FAFC` / `#F9FBFC` canvas, `#0F172A` charcoal text, `#047857` / `#059669` trust-green accents, and semantic status pills (`badge-verified`, `badge-pending`, `badge-rejected`)
- **Database & ORM**: MongoDB with Prisma ORM v6 (`@db.ObjectId` models & indexes)
- **Data Visualization & Icons**: Recharts & Lucide React

---

## 🚀 Quick Start Guide

### Option A: Run Everything with Docker Compose (Recommended)
Runs **MongoDB 8** (auto-initialized as replica set `rs0`) and the **LandSure AI** Next.js application in containers, automatically pushing the Prisma schema and seeding demo records on startup:

```bash
cd D:\Capstone\landsure-ai
docker compose up --build -d
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

To stop containers:
```bash
docker compose down
```

### Option B: Run Locally Without Docker
#### 1. Navigate & Install Dependencies
```bash
cd D:\Capstone\landsure-ai
npm install
```

### 2. Configure MongoDB Connection (`.env`)
Ensure `DATABASE_URL` in `.env` points to a MongoDB replica set (required by Prisma for MongoDB transactions—either **MongoDB Atlas** or a local `mongod --replSet rs0` instance):
```env
DATABASE_URL="mongodb://127.0.0.1:27017/landsure_ai?replicaSet=rs0"
JWT_SECRET="landsure-ai-ultra-secure-secret-key-2026"
```

### 3. Sync Database Schema & Seed Sample Records
```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```
*(Seeds 3 role accounts, 7 Indian revenue land records across Uttar Pradesh, Madhya Pradesh, Bihar, Rajasthan, Maharashtra, and Punjab, plus validation results, audit logs, and notifications.)*

### 4. Start Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔑 Pre-Seeded Demo Accounts

All demo credentials use the password: **`password123`**

| Role | Email | Password | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **Chief Admin** | `admin@landsure.gov.in` | `password123` | Full administrative control, officer directory, macro analytics, audit trail |
| **Verification Officer (SDM)** | `officer@landsure.gov.in` | `password123` | Verification queue, side-by-side inspection, title approval/rejection/corrections |
| **Data Entry Operator** | `operator@landsure.gov.in` | `password123` | Document ingestion, OCR extraction review, draft management, verification submission |

---

## 📂 Repository Structure

```
landsure-ai/
├── prisma/
│   ├── schema.prisma            # 8 MongoDB models (@db.ObjectId) + Role, RecordStatus, ValidationStatus, DocumentType enums
│   └── seed.ts                  # Seeds 3 role users & 7 realistic Indian revenue land records
├── scripts/
│   └── test-system.ts           # End-to-end integration verification script
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/       # POST credential verification, JWT cookie & USER_LOGIN audit
│   │   │   │   ├── register/    # POST new account creation & session issuance
│   │   │   │   └── me/          # GET current session user / POST logout
│   │   │   ├── records/
│   │   │   │   ├── route.ts     # GET search/filter/paginated records & POST create/submit
│   │   │   │   └── [id]/        # GET full record profile & PATCH field edits or officer verification
│   │   │   ├── ocr/process/     # POST multipart upload -> OCR extraction + validation preview
│   │   │   ├── analytics/       # GET live KPIs, monthly velocity, status/district/type charts
│   │   │   ├── users/           # GET/POST/PATCH Admin-only staff directory
│   │   │   ├── audit/           # GET searchable & filterable statutory audit logs
│   │   │   └── notifications/   # GET unread alerts & PATCH mark-all-read
│   │   ├── dashboard/
│   │   │   ├── layout.tsx       # Collapsible role-aware sidebar, global search, notification dropdown
│   │   │   ├── page.tsx         # Executive KPI overview, charts & recent records table
│   │   │   ├── upload/          # 4-step document upload, OCR stream, validation flags & submit
│   │   │   ├── records/         # Searchable & filterable cadastral repository
│   │   │   │   └── [id]/        # Record details, inline correction, verification history & audit trail
│   │   │   ├── verification/    # Officer verification queue & decision console
│   │   │   ├── analytics/       # District & land classification analytics
│   │   │   ├── users/           # Admin user creation & active/inactive toggling
│   │   │   ├── audit/           # Statutory audit journal
│   │   │   └── settings/        # OCR model & confidence threshold UI settings
│   │   ├── login/               # Branded split-screen login with quick-demo role switchers
│   │   ├── register/            # Staff registration page
│   │   ├── forgot-password/     # Password reset request page
│   │   ├── globals.css          # Tailwind v4 design tokens, cards & status badges
│   │   ├── layout.tsx           # Root layout with Plus Jakarta Sans & JetBrains Mono fonts
│   │   └── page.tsx             # Public landing page with workflow, features & demo guide
│   └── lib/
│       ├── auth.ts              # JWT, bcrypt, getSession() & requireAuth() RBAC guards
│       ├── prisma.ts            # Singleton Prisma client
│       ├── ocr.ts               # IOcrEngine interface & MockOcrEngine implementation
│       ├── validation.ts        # Automated cadastral rules & scoring engine
│       └── audit.ts             # logAuditTrail() & createNotification() helpers
├── .env                         # MongoDB DATABASE_URL & JWT_SECRET (ignored by git)
├── .env.example                 # Environment variable template
├── .dockerignore                # Docker build exclusions
├── Dockerfile                   # Multi-step Node 22 + Prisma + Next.js container build
├── docker-compose.yml           # Orchestrates MongoDB (rs0 replica set) + LandSure AI app
├── scripts/
│   ├── docker-start.mjs         # Container entrypoint (db push, seed if empty, next start)
│   └── test-system.ts           # End-to-end integration verification script
├── next.config.ts               # Next.js configuration
├── postcss.config.mjs           # PostCSS config with @tailwindcss/postcss
└── package.json                 # Dependencies & scripts
```

---

## 🧪 Verification & Testing

Run the TypeScript check and end-to-end verification script from `landsure-ai`:
```bash
npx tsc --noEmit
npx tsx scripts/test-system.ts
```

`scripts/test-system.ts` verifies:
1. Seeded land record volume in the database.
2. Presence of all 3 RBAC user roles (`ADMIN`, `VERIFICATION_OFFICER`, `DATA_ENTRY_OPERATOR`).
3. OCR engine extraction output and confidence scoring.
4. Automated validation status and score calculation.
5. Statutory audit trail persistence.

---

## 🛡️ License & Compliance

Designed and built for **Capstone Project Evaluation**, following digital land record modernization patterns (DILRMP-aligned workflows).
