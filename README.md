# Inspecio

Independent move-in / move-out property inspections. Clients (landlords or tenants) book an inspection, an
inspector accepts it, records the property's condition item by item at move-in, re-checks every item at
move-out, and the platform produces a comparison report (with PDF export) showing what changed.

```
frontend/   React 19 + TypeScript + Vite + Ant Design + TanStack Query
backend/    Spring Boot 4 (Java 21) + Spring Security (JWT) + JPA + Flyway
docker-compose.yml   PostgreSQL + API + nginx-served SPA
```

## Quick start

### Everything in Docker

```bash
docker compose up --build
# open http://localhost:3000
```

### Local development

Requirements: Java 21, Maven 3.9+, Node 20+.

```bash
# 1. API on :8080. Uses a file-based H2 database in ./backend/data; no setup needed.
cd backend && mvn spring-boot:run

# 2. Web app on :5173 (proxies /api to :8080)
cd frontend && npm install && npm run dev
```

API docs: http://localhost:8080/swagger-ui.html

### Demo accounts

Seeded automatically into an empty database (dev profile, and Docker unless `APP_SEED=false`):

| Role      | Email                    | Password       |
|-----------|--------------------------|----------------|
| Client    | `client@inspecio.dev`    | `Password123!` |
| Inspector | `inspector@inspecio.dev` | `Password123!` |

The seed includes jobs in every state, including a completed one with a full report.

## How it works

```
LISTED ──accept──▶ ACCEPTED ──submit move-in──▶ INITIAL_CHECK_DONE ──submit move-out──▶ COMPLETED
   │
   └──cancel (refund)──▶ CANCELLED
```

| Step | Who | What happens |
|------|-----|--------------|
| Book | Client | Picks a package, enters the address (and places, for Premium), adds photos, pays. The **server** computes the price. |
| Accept | Inspector | Claims a job from the board. Optimistic locking guarantees only one inspector wins. Contact details are revealed to both sides. |
| Move-in check | Inspector | Records items (condition Good/Fair/Poor, description, remark, photo), then submits. Entries are then locked and become visible to the client. |
| Move-out check | Inspector | Records a reading **linked to each move-in item**, plus any new findings. Submission requires every move-in item to be re-checked. |
| Report | Both | Each item gets a verdict (Maintained, Worn, Damaged, Improved, Repaired, …) and the report can be downloaded as a PDF. |

## Architecture

### Backend (`backend/src/main/java/com/inspecio`)

Packaged by feature, each with its entity, repository, service, controller and DTOs:

| Package       | Responsibility |
|---------------|----------------|
| `user`        | Accounts, registration/login, profile, avatar |
| `job`         | Job aggregate and lifecycle, pricing (`PackageType`), access rules (`JobAccess`) |
| `inspection`  | Inspection items, check submission, comparison report (`Assessment`) |
| `payment`     | Payment record + `PaymentGateway` port (currently `SimulatedPaymentGateway`) |
| `storage`     | `StorageService` port + local-disk implementation, file serving |
| `security`    | Stateless JWT (HS256) via Spring Security's OAuth2 resource server |
| `common`      | `ApiException` and a global handler returning RFC 9457 problem details |
| `seed`        | Demo data |

Design points:

- **Rules live in the domain.** `Job` owns its state transitions. `JobAccess` is the single place that decides who
  can see or act on a job: clients see only their own jobs, inspectors see the open board plus their own assignments, and
  other users' jobs return 404 so IDs can't be probed.
- **The server is the source of truth** for prices, roles and state. The client never sends an amount or a role
  on protected calls, and authorization is enforced with `@PreAuthorize` and in the services.
- **Explicit pairing.** A move-out reading references its move-in item (`initial_item_id`, unique), so the report
  never relies on list order.
- **Schema by migration.** Flyway owns the schema (`db/migration`), and Hibernate only validates it. The SQL runs on both
  PostgreSQL and H2 (PostgreSQL mode).
- **Ports for external services.** Payments and file storage sit behind interfaces, so you can add a real provider
  (Razorpay or Stripe, S3 or Cloudinary) without touching business code.

### Frontend (`frontend/src`)

| Folder        | Contents |
|---------------|----------|
| `api/`        | Axios client (token injection, 401 → logout, problem-detail error messages), typed endpoints, React Query hooks |
| `auth/`       | Session context (persisted, revalidated on load, auto-logout on expiry) and role-aware route guard |
| `layouts/`    | Public marketing layout and the signed-in app shell (sidebar, header, responsive drawer) |
| `pages/`      | Home, auth, dashboard, booking wizard, job board, job detail, move-in/move-out checks, report, profile |
| `components/` | Shared UI: job card, status/condition tags, item form, progress, feedback states |
| `report/`     | PDF document (`@react-pdf/renderer`), loaded on demand |
| `theme/`      | Ant Design theme tokens, persisted light/dark mode |

Routes under `/app` require login, and `/app/jobs/new` and `/app/jobs/available` are additionally restricted by role.

## API overview

All endpoints are under `/api`. Errors are `application/problem+json` with `detail` and, for validation, `errors`.

| Method | Path | Who |
|--------|------|-----|
| POST | `/auth/register`, `/auth/login` | public |
| GET / PUT | `/users/me` · PUT `/users/me/password` · POST `/users/me/photo` | any user |
| GET | `/pricing` | public |
| GET | `/jobs` (mine) · `/jobs/{id}` | any user |
| GET | `/jobs/available` | inspector |
| POST | `/jobs` · `/jobs/{id}/images` · `/jobs/{id}/cancel` | client |
| POST | `/jobs/{id}/accept` | inspector |
| GET | `/jobs/{id}/items?checkType=` | client (submitted checks) / assigned inspector |
| POST / DELETE | `/jobs/{id}/items` (multipart: `item` JSON + `photo`) · `/jobs/{id}/items/{itemId}` | assigned inspector |
| POST | `/jobs/{id}/checks/{INITIAL\|FINAL}/complete` | assigned inspector |
| GET | `/jobs/{id}/report` | client / assigned inspector |
| GET | `/files/{folder}/{name}` | public (unguessable UUID names) |

## Configuration

| Variable | Default | Purpose |
|----------|---------|---------|
| `SPRING_PROFILES_ACTIVE` | `dev` | `dev` = H2 file DB, `prod` = PostgreSQL |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | local Postgres | `prod` datasource |
| `APP_JWT_SECRET` | dev-only value | HS256 key, **≥ 32 bytes; must be set in production** |
| `APP_JWT_TTL` | `PT12H` | Token lifetime |
| `APP_UPLOAD_DIR` | `./uploads` | Where photos are stored |
| `APP_CORS_ORIGINS` | `http://localhost:*` | Only needed if the SPA is served from a different origin than the API |
| `APP_SEED` | `true` (dev) / `false` (prod) | Seed demo data into an empty DB |
| `VITE_API_URL` (frontend build) | empty = same origin | API base URL if not proxied |

## Tests

```bash
cd backend && mvn test          # unit tests + full lifecycle integration tests (MockMvc, in-memory H2)
cd frontend && npm run build    # type-check + production build
cd frontend && npm run lint
```

## What is simulated

- **Payments.** `SimulatedPaymentGateway` always succeeds and returns a fake reference, and cancellation marks the payment
  refunded. Swap in a real gateway implementation before taking money.
- **File storage** is local disk (a Docker volume in Compose). Use an object-storage implementation of
  `StorageService` when running more than one API instance.
