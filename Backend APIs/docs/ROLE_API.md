# CiaoNest API — Role coverage matrix

All routes are under `/api/v1` unless noted. Three roles: **STUDENT**, **LANDLORD**, **ADMIN**.

## Shared (all roles)

| Module | Endpoints | Notes |
|--------|-----------|--------|
| **Auth** | `POST /auth/login`, `/refresh` | Public |
| **Auth** | `GET /auth/me`, `POST /auth/logout` | Bearer |
| **Auth** | `POST /auth/register/student`, `/register/landlord` | Public signup |
| **Notifications** | `GET /`, `/unread-count`, `PATCH /:id/read`, `POST /read-all` | Own inbox only |
| **Health** | `GET /health` | Public |

---

## Student (`student/` app + marketing site)

| Area | Endpoints | Purpose |
|------|-----------|---------|
| Profile | `GET/PATCH /students/me` | Dashboard profile |
| Properties | `GET /properties`, `/slug/:slug`, `/:id` | Browse (optional auth → `isSaved`) |
| Saved | `GET /properties/saved`, `POST/DELETE /properties/:id/save` | Wishlist |
| Report | `POST /properties/:id/report` | Flag listing |
| Bookings | `POST /bookings`, `GET /bookings`, `GET/PATCH /bookings/:id` | Inquiries & viewings |
| Messages | `GET/POST /messages/threads`, thread detail, send, read | Chat with landlords |
| Leads | `POST /leads` | Track VIEW/WHATSAPP/PHONE (optional auth) |
| Reviews | `POST /reviews`, `GET /reviews` (own) | Submit & view own |
| Referrals | `GET /referrals/me`, `POST /referrals/invite` | Referral program |
| Jobs | `GET /jobs`, `GET /jobs/:id`, `POST /jobs/:id/apply`, `GET /jobs/applications/me` | Campus jobs |
| Coupons | `GET /coupons`, `POST /coupons/validate`, `POST /coupons/:id/redeem` | Discounts |
| Complaints | `POST /complaints`, `GET /complaints`, `GET /complaints/:id`, `POST /:id/responses` | Support |
| Site inquiries | `POST /site-inquiries` | Public contact form & program applications |
| SEO pages | `GET /seo-pages/lookup?pagePath=` | Marketing metadata (SSR) |

---

## Landlord (`landlord/` app)

| Area | Endpoints | Purpose |
|------|-----------|---------|
| Auth (public) | `POST /auth/forgot-password`, `POST /auth/reset-password` | Password reset (Redis token; dev exposes link) |
| Profile | `GET/PATCH /landlords/me`, `POST /landlords/me/documents`, `POST /landlords/me/avatar` | Profile, CNIC, avatar upload |
| Dashboard | `GET /landlords/me/overview` | Stats, 30d analytics series, leads by channel, recent leads |
| Listings | `POST /properties`, `GET /properties` (own), `PATCH/DELETE /:id` | CRUD listings |
| Listing flow | `POST /:id/submit`, `/media`, `DELETE /:id/media/:mediaId`, `POST /:id/archive` | Publish pipeline |
| Analytics | `GET /properties/:id/analytics?days=30` | Views, saves, lead clicks |
| Leads | `GET/PATCH /leads` | Lead inbox |
| Bookings | `GET/PATCH /bookings` | Student inquiries on own properties |
| Messages | `GET /messages/threads`, detail, send, read | Inbox |
| Reviews | `GET /reviews` (own properties), `PATCH /reviews/:id/reply` | Reputation |
| Complaints | `GET /complaints`, respond | Disputes involving them |

Landlords **cannot**: approve own listings, moderate reviews, manage jobs/coupons, access admin routes.

---

## Admin (`admin/` app)

| Area | Endpoints | Purpose |
|------|-----------|---------|
| Dashboard | `GET /admin/overview` | Counts for dashboard widgets |
| Reference | CRUD `/cities`, `/universities` | Launch cities & universities |
| Students | `GET /students`, `GET /students/:id`, `PATCH /students/:id/status` | User management |
| Landlords | `GET /landlords`, `GET /:id`, verification approve/reject, `PATCH /:id/status` | Verification & suspend |
| Properties | `GET /properties` (all statuses), `PATCH /:id`, approve/reject/feature/archive, `POST /:id/dismiss-report` | Moderation |
| Bookings | `GET /bookings` | Platform-wide |
| Leads | `GET /leads` | All leads |
| Reviews | `GET /reviews`, approve/reject/flag | Moderation queue |
| Complaints | `GET /complaints`, `PATCH /:id`, responses (internal notes) | Support ops |
| Messages | `GET /messages/threads`, `GET /messages/threads/:id` | Read-only oversight (student ↔ landlord per listing) |
| Referrals | `GET /referrals` | Referral audit |
| Jobs | CRUD `/jobs`, `GET /jobs/applications`, `PATCH /applications/:id` | Jobs module |
| Coupons | CRUD `/coupons` | Promotions |
| SEO pages | CRUD `/seo-pages`, public `GET /seo-pages/lookup?pagePath=` | **Student Next.js app only** (admin is the editor UI) |
| Site inquiries | `GET /site-inquiries`, `GET /:id`, `PATCH /:id` | Contact & program applications inbox |

Admins **cannot**: post student reviews, apply to jobs as student, redeem coupons (by design).

---

## Public (no login)

- Browse active properties, cities, universities  
- `POST /leads` (guest tracking)  
- `POST /site-inquiries` (contact & program apply forms)  
- `POST /auth/register/*`  
- Active jobs list  

---

## Structure (layers)

```
src/modules/{module}/
  *.routes.js      → RBAC + HTTP paths
  *.controller.js  → try/catch + ResponseTraits
  *.service.js     → business rules
  *.validator.js   → Zod schemas
src/repositories/  → Prisma access
src/core/          → traits, middleware, serializers, helpers
```

---

## Intentionally out of scope (schema exists, no REST yet)

- **ActivityLog** — audit trail (add when admin audit UI is wired)  
- **Automated analytics writes** — `PropertyAnalyticsDaily` read API exists; background aggregation can be added later  

---

## Demo accounts

| Email | Role | Password |
|-------|------|----------|
| student@ciaonest.com | STUDENT | 123456 |
| landlord@ciaonest.com | LANDLORD | 123456 |
| admin@ciaonest.com | ADMIN | 123456 |
