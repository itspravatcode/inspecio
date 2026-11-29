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
| Admin     | `admin@inspecio.dev`     | `Password123!` |

The seed includes jobs in every state (one completed, with a full report and a review), scheduled visits, and an
inspector (`rahul@inspecio.dev`) awaiting admin approval. A database seeded by an older version still gets the
admin account.

**Emails in development:** without SMTP settings, every email (verification links, password resets,
notifications) is written to the backend log, so you can follow the links from there.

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
| Review | Client | Rates the inspector 1–5 with an optional comment. The average appears on the inspector's profile and job cards. |
| Share | Client | Creates a revocable public link (`/r/<token>`) to the report, with contact and payment details hidden. |

**Visits.** Each job has a move-in and a move-out visit time. Either party proposes a time and the other confirms it or
suggests another. Clients can give a preferred move-in time when booking. The move-out visit must come after the move-in visit.

**Notifications.** Accepting a job, proposing or confirming a visit, submitting a check, writing a review and approving an
inspector all create an in-app notification (the bell, polled every 30 seconds) and send an email after the database change commits.

**Accounts.** New users confirm their email before they can book or accept jobs. New inspectors also need an admin's
approval before they see the job board. Admins can deactivate accounts, which takes effect on the user's next request.

## Architecture

### Backend (`backend/src/main/java/com/inspecio`)

Packaged by feature, each with its entity, repository, service, controller and DTOs:

| Package       | Responsibility |
|---------------|----------------|
| `user`        | Accounts, login/refresh/logout, email verification, password reset, hashed one-time tokens |
| `job`         | Job aggregate and lifecycle, pricing (`PackageType`), access rules (`JobAccess`) |
| `inspection`  | Inspection items, check submission, comparison report (`Assessment`), share links |
| `review`      | Client reviews and the inspector rating aggregate |
| `notification`| In-app notifications, `EmailSender` port (SMTP or log), after-commit async delivery |
| `admin`       | Platform stats, user approval/deactivation, all-jobs view |
| `payment`     | Payment record + `PaymentGateway` port (currently `SimulatedPaymentGateway`) |
| `storage`     | `StorageService` port + local-disk implementation, file serving |
| `security`    | Short-lived JWT access tokens (HS256) via Spring Security's OAuth2 resource server |
| `common`      | `ApiException` and a global handler returning RFC 9457 problem details |
| `seed`        | Demo data |

Design points:

- **Sessions.** Logging in returns a 15-minute access token, which the web app keeps only in memory, plus a 30-day
  refresh token in an `HttpOnly`, `SameSite=Strict` cookie scoped to `/api/auth`. The app restores the session on page
  load and silently refreshes on a 401. Refresh, verification and reset tokens are stored only as SHA-256 hashes.
  Logout revokes the refresh token, and a password reset revokes all of the user's sessions.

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
| `theme/`      | Design tokens (`tokens.ts`: colour, type, spacing, radius, shadow for light and dark). Published as CSS variables and mapped onto the Ant Design theme. Fraunces (headings) and Inter (body) are self-hosted. Persisted light/dark mode |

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
| GET | `/jobs/{id}/report` | client / assigned inspector / admin |
| POST / DELETE | `/jobs/{id}/report/share` | client |
| GET | `/public/reports/{token}` | public |
| PUT | `/jobs/{id}/visits/{INITIAL\|FINAL}` (propose) · POST `…/confirm` | client / assigned inspector |
| POST | `/jobs/{id}/review` | client (completed jobs) |
| GET | `/inspectors/{id}` (profile + reviews) | any user |
| GET | `/notifications` · `/notifications/unread-count` · POST `/notifications/{id}/read` · `/notifications/read-all` | any user |
| POST | `/auth/refresh` · `/auth/logout` · `/auth/verify-email` · `/auth/resend-verification` · `/auth/forgot-password` · `/auth/reset-password` | public (cookie) / user |
| GET / POST | `/admin/stats` · `/admin/users` · `/admin/users/{id}/approve\|revoke-approval\|activate\|deactivate` · `/admin/jobs` | admin |
| GET | `/files/{folder}/{name}` | public (unguessable UUID names) |

## Configuration

| Variable | Default | Purpose |
|----------|---------|---------|
| `SPRING_PROFILES_ACTIVE` | `dev` | `dev` = H2 file DB, `prod` = PostgreSQL |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | local Postgres | `prod` datasource |
| `APP_JWT_SECRET` | dev-only value | HS256 key, **≥ 32 bytes; must be set in production** |
| `APP_JWT_TTL` | `PT15M` | Access token lifetime |
| `APP_REFRESH_TTL` | `P30D` | Session (refresh cookie) lifetime |
| `APP_COOKIE_SECURE` | `false` (dev) / `true` (prod) | Send the refresh cookie only over HTTPS. Docker Compose defaults to `false` because it serves plain HTTP |
| `APP_FRONTEND_URL` | `http://localhost:5173` | Base URL for links in emails |
| `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` | unset | SMTP delivery; when unset, emails are logged |
| `APP_MAIL_FROM` | `Inspecio <no-reply@inspecio.local>` | Sender address |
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
