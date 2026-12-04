# CiaoNest Backend API

Aligned with **ocean-erp** (`D:\Khushi Motors\ocean-erp\backend`) for stack stability.

## Stack (same versions as ocean-erp)

| Layer | Package |
|-------|---------|
| Runtime | Node.js 20+ |
| HTTP | Express 5 |
| ORM | **Prisma 6** + MySQL (`url` in `schema.prisma`) |
| Cache / queues | Redis + **BullMQ 5** |
| Auth | JWT + **bcryptjs** |
| Uploads | Multer 1.x (local disk) |
| Rate limit | express-rate-limit 7 + **rate-limit-redis** (production) |
| Logging | **Winston** + daily rotate file |
| Validation | Zod 3 |

## Structure (ocean-erp pattern)

```
backend/
├── prisma/schema.prisma
├── src/
│   ├── server.js          # boots workers + connection checks
│   ├── app.js
│   ├── config/
│   │   ├── database.js    # PrismaClient singleton
│   │   ├── redis.js       # ioredis (maxRetriesPerRequest: 3)
│   │   ├── queue.js       # BullMQ Queue instances
│   │   ├── logger.js      # winston
│   │   └── index.js       # env validation at startup
│   ├── jobs/
│   │   ├── email.job.js   # Worker (dedicated Redis, maxRetriesPerRequest: null)
│   │   └── notifications.job.js
│   ├── core/middleware/
│   └── modules/
└── logs/
```

## Setup

```bash
cd backend
cp .env.example .env
yarn install
yarn db:generate
yarn db:migrate   # after schema approval
yarn dev
```

Workers start with the API process (see `src/server.js`), same as ocean-erp — no separate `worker` script.

## Prisma

Uses **Prisma 6** classic setup (no `prisma.config.ts`, no driver adapter). `DATABASE_URL` stays in `.env` and `schema.prisma`.

## Seed & auth (Phase 1)

```bash
yarn db:seed
```

| Email | Role | Password |
|-------|------|----------|
| student@ciaonest.com | STUDENT | 123456 |
| landlord@ciaonest.com | LANDLORD | 123456 |
| admin@ciaonest.com | ADMIN | 123456 |

### Auth endpoints (`/api/v1/auth`)

| Method | Path | Auth |
|--------|------|------|
| POST | `/login` | Public |
| POST | `/refresh` | Public |
| POST | `/register/student` | Public |
| POST | `/register/landlord` | Public |
| POST | `/logout` | Bearer + body `{ refreshToken }` |
| GET | `/me` | Bearer |

## Reference data (Phase 2)

| Resource | Public | Admin only |
|----------|--------|------------|
| `GET/POST /api/v1/cities` | List, get by id | Create |
| `PATCH/DELETE /api/v1/cities/:id` | — | Update, delete |
| `GET/POST /api/v1/universities` | List, get by id | Create |
| `PATCH/DELETE /api/v1/universities/:id` | — | Update, delete |

Query: `?paginated=false` for dropdowns; `?paginated=true&page=1&limit=50` for tables (max `limit=1000`).

## Properties (Phase 3)

Base path: `/api/v1/properties`

| Method | Path | Auth |
|--------|------|------|
| GET | `/` | Public (optional Bearer for `isSaved`) |
| GET | `/slug/:slug` | Public (optional Bearer) |
| GET | `/:id` | Public (optional Bearer) |
| GET | `/saved` | STUDENT |
| POST | `/` | LANDLORD |
| PATCH | `/:id` | LANDLORD |
| DELETE | `/:id` | LANDLORD |
| POST | `/:id/submit` | LANDLORD |
| POST | `/:id/media` | LANDLORD (multipart) |
| DELETE | `/:id/media/:mediaId` | LANDLORD |
| POST | `/:id/archive` | LANDLORD |
| POST | `/:id/save` | STUDENT |
| DELETE | `/:id/save` | STUDENT |
| POST | `/:id/report` | STUDENT |
| GET | `/:id/analytics` | LANDLORD, ADMIN |
| POST | `/:id/approve` | ADMIN |
| POST | `/:id/reject` | ADMIN |
| PATCH | `/:id/feature` | ADMIN |

## Profiles (Phase 4)

### Students (`/api/v1/students`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/me` | STUDENT |
| PATCH | `/me` | STUDENT |
| GET | `/` | ADMIN |
| GET | `/:id` | ADMIN (user id) |
| PATCH | `/:id/status` | ADMIN — account suspend/activate |

Query (admin list): `search`, `city`, `universityId`, `status`, plus pagination params.

### Landlords (`/api/v1/landlords`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/me` | LANDLORD |
| PATCH | `/me` | LANDLORD |
| POST | `/me/documents` | LANDLORD (multipart: `cnicFront`, `cnicBack`, `ownershipProof`) |
| GET | `/` | ADMIN |
| GET | `/:id` | ADMIN (user id) |
| POST | `/:id/verification/approve` | ADMIN |
| POST | `/:id/verification/reject` | ADMIN (body: `{ rejectionReason }`) |
| PATCH | `/:id/status` | ADMIN — account suspend/activate |

Query (admin list): `search`, `city`, `verificationStatus`, `cnicStatus`, `status`, plus pagination params.

## Engagement (Phase 5)

### Bookings (`/api/v1/bookings`)

| Method | Path | Auth |
|--------|------|------|
| POST | `/` | STUDENT |
| GET | `/` | STUDENT, LANDLORD, ADMIN |
| GET | `/:id` | STUDENT, LANDLORD, ADMIN |
| PATCH | `/:id` | STUDENT (cancel/note), LANDLORD (status/schedule), ADMIN |

Body (create): `{ propertyId, note?, scheduledAt?, label? }`

### Leads (`/api/v1/leads`)

| Method | Path | Auth |
|--------|------|------|
| POST | `/` | Public (optional Bearer attaches student) |
| GET | `/` | LANDLORD, ADMIN |
| GET | `/:id` | LANDLORD, ADMIN |
| PATCH | `/:id` | LANDLORD, ADMIN |

Body (track): `{ propertyId, channel, guestName?, guestPhone? }` — channels: `MESSAGE`, `WHATSAPP`, `PHONE`, `SAVE`, `VIEW`

### Messages (`/api/v1/messages`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/threads` | STUDENT, LANDLORD |
| POST | `/threads` | STUDENT |
| GET | `/threads/:id` | STUDENT, LANDLORD |
| POST | `/threads/:id/messages` | STUDENT, LANDLORD |
| POST | `/threads/:id/read` | STUDENT, LANDLORD |

Body (create thread): `{ propertyId, body? }` — Body (send): `{ body }`

## Platform (Phase 6)

### Reviews (`/api/v1/reviews`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/` | Public (approved only); student/landlord/admin see scoped |
| GET | `/:id` | Public (approved) or scoped |
| POST | `/` | STUDENT |
| PATCH | `/:id/reply` | LANDLORD |
| POST | `/:id/approve` | ADMIN |
| POST | `/:id/reject` | ADMIN |
| PATCH | `/:id/flag` | ADMIN |

### Complaints (`/api/v1/complaints`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/` | STUDENT, LANDLORD, ADMIN |
| POST | `/` | STUDENT, LANDLORD |
| GET | `/:id` | STUDENT, LANDLORD, ADMIN |
| PATCH | `/:id` | ADMIN |
| POST | `/:id/responses` | STUDENT, LANDLORD, ADMIN |

### Referrals (`/api/v1/referrals`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/me` | STUDENT — stats + invites |
| POST | `/invite` | STUDENT — `{ referredEmail }` |
| GET | `/` | ADMIN |

### Jobs (`/api/v1/jobs`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/` | Public (ACTIVE) / ADMIN (all) |
| GET | `/:id` | Public (ACTIVE) |
| POST | `/` | ADMIN |
| PATCH | `/:id` | ADMIN |
| POST | `/:id/apply` | STUDENT |
| GET | `/applications/me` | STUDENT |
| GET | `/:id/applications` | ADMIN |
| PATCH | `/applications/:id` | ADMIN |

### Coupons (`/api/v1/coupons`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/` | Public (active) / ADMIN (all) |
| POST | `/validate` | Public — `{ code }` |
| POST | `/` | ADMIN |
| PATCH | `/:id` | ADMIN |
| POST | `/:id/redeem` | STUDENT |

### Notifications (`/api/v1/notifications`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/` | Bearer (own) |
| GET | `/unread-count` | Bearer |
| PATCH | `/:id/read` | Bearer |
| POST | `/read-all` | Bearer |

## Admin dashboard

| Method | Path | Auth |
|--------|------|------|
| GET | `/admin/overview` | ADMIN |

## Role coverage

Full matrix for **Student**, **Landlord**, and **Admin** apps: see [`docs/ROLE_API.md`](docs/ROLE_API.md).

## Env notes

- `CORS_ALLOWED_ORIGINS` (ocean) or `CORS_ORIGINS` (legacy) both work.
- Rate limits are **disabled in development** (ocean pattern).
