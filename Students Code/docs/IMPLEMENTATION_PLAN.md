# Student app — API integration plan (draft for approval)

Wire the **Next.js student app** (`student/`) to `backend` at `/api/v1`, mirroring patterns from **landlord** and **admin** (axios services, traits, TanStack Query, Zod + RHF, skeletons, server pagination where lists are large).

**Prerequisite:** Admin + reference data APIs are live. Backend student endpoints are documented in [`backend/docs/ROLE_API.md`](../../backend/docs/ROLE_API.md).

**Demo account:** `student@ciaonest.com` / `123456` (role `STUDENT`)

**Dev URLs:**
- Student: `http://localhost:3000`
- API: `http://localhost:5000/api/v1`

---

## 1. Current state

### What exists today

| Area | UI | Data source |
|------|-----|-------------|
| Marketing home | `/` — hero, universities slider, cities, listings teaser | Hardcoded arrays + static images |
| Properties browse | `/properties` — filters, map, list | **API** `GET /properties` + `/properties/[slug]` |
| Auth | `AuthModal` + password reset pages | **JWT** (`AuthContext` + axios) |
| Dashboard | `/dashboard/*` — full student hub | **TanStack Query** + API; `StudentDataContext` only compare/lastSearch |
| Static pages | about, contact, help, terms, policies, support | Mostly static copy |

### What is missing (vs landlord/admin)

- No `axios`, interceptors, or JWT refresh
- No TanStack Query
- No `api/services/*`, `lib/traits/*`, `lib/queryKeys.js`, mappers
- No `react-hook-form` / `@hookform/resolvers` (forms are inline state)
- No `sonner` toasts (Radix toast only)
- No real-time (Socket.IO / Web Push) — landlord has both for messages
- No automated tests
- Skeletons exist for **properties** only; dashboard modules use spinners or instant mock render

### Backend readiness (student-relevant)

| API | Public read | Student auth | Notes |
|-----|-------------|--------------|-------|
| `GET /cities`, `/areas`, `/universities` | Yes | — | Admin writes; student reads active records |
| `GET /properties`, `/properties/:id`, `/slug/:slug` | Yes (ACTIVE only) | Optional → `isSaved` | Supports `search`, filters, **server pagination** |
| Auth | `POST /auth/register/student`, `/login`, `/refresh`, `/logout` | — | Same as landlord |
| Password reset | `POST /auth/forgot-password` (`role: STUDENT`) | — | BullMQ email (already on API) |
| Profile | — | `GET/PATCH /students/me` | |
| Saved | — | `GET /properties/saved`, save/unsave | |
| Bookings, messages, leads, reviews, jobs, coupons, complaints, referrals | Mixed | Per ROLE_API | |

---

## 2. Dependencies to add

Align with landlord/admin stack (versions can match landlord `package.json`).

| Package | Purpose |
|---------|---------|
| `axios` | HTTP client + interceptors |
| `@tanstack/react-query` | Server state, cache, pagination queries |
| `react-hook-form` + `@hookform/resolvers` | Forms (auth, profile, booking, contact where needed) |
| `sonner` | API error/success toasts (optional: keep Radix for in-app only) |
| `socket.io-client` | Real-time messages (Phase G) |

**Dev (optional but recommended):**
| Package | Purpose |
|---------|---------|
| `vitest` | Unit tests for mappers, URL↔API param builders |

**Already present:** `zod`, `next`, `leaflet`, `framer-motion`, Radix toast/slider, `Skeleton` component.

### Env (`student/.env.local`)

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
NEXT_PUBLIC_UPLOADS_BASE_URL=http://localhost:5000
```

Password reset links use backend `STUDENT_APP_URL` (should match `http://localhost:3000`).

---

## 3. Target architecture

### Folder layout (new)

```
student/
  src/ or lib/ + api/          # pick one root; recommend mirror landlord under lib/
  lib/
    traits/
      response.traits.js       # unwrap / unwrapPaginated (copy from landlord)
      error.traits.js
    api/
      axios.config.js          # Bearer, 401 refresh queue
      auth.storage.js          # cn_student_access_token, cn_student_refresh_token
      lib/unwrapList.js
    queryKeys.js
    mappers/
      property.mapper.js
      university.mapper.js
      city.mapper.js
      thread.mapper.js
      ...
    validations/
      auth.schema.js
      profile.schema.js
      ...
  api/services/                # OR lib/api/services — one convention
    auth.service.js
    properties.service.js
    cities.service.js
    ...
  hooks/
    queries/
    mutations/
    usePaginatedList.js        # same contract as admin
    useThrottledSubmit.js
  components/
    skeletons/                 # dashboard + shared (extend properties skeletons)
```

### Layering (every feature)

```
Page (client) → useQuery / useMutation → service (try/catch) → axios → API
                     ↓
              mapper → UI shape (keep existing component props stable where possible)
```

### Providers (`AppProviders`)

```text
QueryClientProvider
  └── AuthProvider          # real JWT; hydrate from tokens + GET /auth/me or /students/me
        └── (deprecate StudentDataProvider gradually — see §6)
```

### Layout model (unchanged routes)

| Shell | Routes | Guard |
|-------|--------|-------|
| `SiteLayout` | `/`, `/properties`, marketing, legal | Public |
| `SiteLayout` + `DashboardShell` | `/dashboard/*` | `DashboardGuard` → JWT required |

**No route restructure required** for Phase A–G; only swap data sources inside existing pages.

---

## 4. Cross-cutting standards (approve as a bundle)

### 4.1 Skeletons & loading

| Surface | Component | When |
|---------|-----------|------|
| Properties list + map | Extend existing `PropertiesSkeletons` | Initial fetch + filter change (keepPreviousData) |
| Property detail (if added) | `PropertyDetailSkeleton` | Route `/properties/[slug]` optional |
| Home reference sections | `UniversitySliderSkeleton`, `CityCardsSkeleton` | Cities/universities query loading |
| Dashboard overview | `DashboardOverviewSkeleton` | Stats / activity |
| Saved grid | `SavedGridSkeleton` | `GET /properties/saved` |
| Messages inbox | `MessagesInboxSkeleton` (mirror admin) | Thread list + active thread |
| Bookings list | `BookingsListSkeleton` | |
| Profile / settings forms | `FormSectionSkeleton` | |
| Global guard | Keep `DashboardGuard` spinner; add optional `AuthHydrationGate` on root | Until tokens + profile resolved |

**Rule:** Never show empty mock data while loading; show skeleton or explicit empty state.

### 4.2 Search

| Module | UX today | Target |
|--------|----------|--------|
| **Properties** | URL query params (`q`, `university`, `area`, `min`, `max`, …) + client filter | **Server-side:** map URL ↔ `GET /properties` query (`search`, `city`, `area`, `universityId`, `minRent`, `maxRent`, `propertyType`, `genderType`, …). Debounce keyword 300ms. Reset page on filter change. |
| **Messages** | Local filter on mock threads | API `search` on `GET /messages/threads` (paginated) |
| **Jobs** (dashboard) | N/A mock | `search` + pagination on `GET /jobs` |
| **Saved** | N/A | Server list; optional client search on current page if API has no search |

**URL as source of truth** for `/properties` (already started) — preserve shareable links.

### 4.3 Pagination

| Module | Recommended pattern | API |
|--------|---------------------|-----|
| Properties browse | **Infinite scroll** or “Load more” in list panel (map stays in sync with loaded ids) | `paginated=true`, `page`, `limit` (default 20) |
| Messages thread list | **Page prev/next** in sidebar (admin `ListPager` pattern) | Same as landlord/admin |
| Bookings | Page controls or infinite scroll | `GET /bookings` paginated |
| Jobs list | Page controls | `GET /jobs` |
| Saved | Full list or paginate if >50 | `GET /properties/saved` |
| Home sliders | Single fetch `paginated=false` or small limit | Reference APIs |

**Shared hook:** `usePaginatedList` (copy from admin) + optional `useInfiniteQuery` wrapper for properties.

**Sort:** Map UI `sort` → API `sortBy` / `sortOrder` (confirm backend property list supports; else client-sort current page only — document gap).

### 4.4 Forms & errors

- Zod schemas in `lib/validations/*`
- `useThrottledSubmit(fn, 500)` on mutations
- `ErrorTraits.normalize(err)` in UI + `sonner` toasts
- 401 → refresh once → logout → redirect `/` + open auth modal

### 4.5 Media URLs

- Mapper helper: prefix `thumbnailUrl` / `logoUrl` / property media with `NEXT_PUBLIC_UPLOADS_BASE_URL` or serializer absolute URLs from API.

---

## 5. Phased delivery (approval gates)

Each phase is independently mergeable. **Do not start implementation until you approve phase order and open decisions (§7).**

### Phase A — Infrastructure ✅

- [x] Dependencies + `.env.local.example`
- [x] `axios.config.js`, `auth.storage.js`, traits, `unwrapList`
- [x] `QueryClientProvider` in `AppProviders`
- [x] `queryKeys.js` skeleton
- [x] `auth.service.js` — login, register/student, refresh, logout, getMe
- [x] Refactor `AuthContext` — real tokens; `user` from API profile shape
- [x] `DashboardGuard` — wait for session hydrate
- [x] `AuthModal` wired to API (password login/register; Google disabled with toast)
- [x] Vitest smoke test for `response.traits`

**Exit:** Can log in as demo student; tokens persist; 401 refresh works.

---

### Phase B — Reference data (marketing home) ✅

**Replaces hardcoded:** `UniversityCategories.jsx`, `SearchByCities.jsx`.

- [x] `cities.service.js`, `areas.service.js`, `universities.service.js` (public GET)
- [x] `reference.mapper.js` — home card shapes + `pickFeaturedCity`
- [x] `useHomeUniversities`, `useHomeAreas`
- [x] Home skeletons + error/empty states
- [x] Links → `/properties?universityId=` and `/properties?city=&area=`

**Exit:** Home reflects admin-managed reference data.

---

### Phase C — Properties browse (public) ✅

**Replaces:** `PROPERTY_LISTINGS` + client-only `filterProperties()` for browse.

- [x] `properties.service.js` — list, getById, getBySlug
- [x] `property.mapper.js` — browse card shape + `isSaved`
- [x] `buildPropertiesSearchParams` + `propertiesUrl.js` — URL ↔ API
- [x] `usePropertiesSearch` — infinite query (20/page) + load more
- [x] `PropertiesPageContent` — skeletons, empty/error, map markers
- [x] University filter from API (`useUniversityFilterOptions`)
- [x] `/properties/[slug]` detail page
- [x] Client filters: verified landlord, amenities, recommended sort

**Exit:** `/properties` fully API-driven; shareable URLs work.

---

### Phase D — Auth UX polish ✅

- [x] Zod + RHF in auth forms (`SignInForm`, `SignUpForm`) — `universityId`, `referralCode`, aligned with `registerStudentSchema`
- [x] `/forgot-password`, `/reset-password` — `role: STUDENT`, dev reset link in non-prod
- [x] Post-login redirect: `?redirect=` (safe paths: `/dashboard`, `/properties`) + `DashboardGuard` sends guests to `/?redirect=…`
- [x] Google sign-in removed from modal (email/password only)
- [x] `auth.service.js` — `forgotPassword`, `resetPassword`

**Exit:** Registration/login/reset match backend validation.

---

### Phase E — Saved & property actions ✅

- [x] `POST/DELETE /properties/:id/save`, `GET /properties/saved`
- [x] `StudentDataContext` — API-backed saves + query invalidation; compare stays local
- [x] Heart/save on cards — guests open auth modal
- [x] `POST /properties/:id/report` — `PropertyReportDialog` on detail page
- [x] `POST /leads` — VIEW on detail; WHATSAPP/PHONE/MESSAGE/SAVE on CTAs

**Exit:** Saved dashboard page shows real wishlist; save toggles persist.

---

### Phase F — Bookings ✅

- [x] `bookings.service.js` — create, list, get, patch (cancel)
- [x] `dashboard/bookings` — skeleton, empty, pagination, cancel request
- [x] Inquiry CTA — `PropertyInquiryDialog` on detail + list cards → `POST /bookings`
- [x] Nav badge `activeBookings` from API summary

**Exit:** Bookings module live; mock bookings removed from `initialStudentData`.

---

### Phase G — Messages (REST + realtime) ✅

- [x] `messages.service.js` — threads, create, detail, send (multipart), mark read
- [x] Inbox + thread detail + skeletons; URL `?thread=` and `?propertyId=` (auto open/create)
- [x] `socket.io-client` + `MessageRealtimeProvider` + `useMessageSocket`
- [x] Mock messages removed; `unreadMessages` from API threads
- [x] Emoji picker wired in `StudentMessageComposer` (unchanged)
- [ ] Optional later: Web Push (landlord parity)

**Exit:** Dashboard messages match landlord inbox behavior.

---

### Phase H — Profile, settings, referrals, jobs, coupons, complaints, reviews ✅

| Submodule | API | Notes |
|-----------|-----|-------|
| Profile | `GET/PATCH /students/me` | University, budget, gender prefs |
| Settings | PATCH `notificationPrefs` on `/students/me` | Coupon validate in settings |
| Referrals | `GET /referrals/me`, `POST /referrals/invite` | Dashboard + overview balance |
| Jobs | `GET /jobs`, apply, `GET /jobs/applications/me` | `/dashboard/jobs` |
| Coupons | `POST /coupons/validate` | Settings; redeem deferred |
| Complaints | `GET/POST /complaints` | `/dashboard/support` |
| Reviews | post + list own | Service wired; UI deferred to Phase I |

**Exit:** Dashboard modules API-backed; **`StudentDataContext` reduced** to compare, activity, lastSearch (localStorage).

---

### Phase I — Polish & tests ✅

- [x] Error boundary on dashboard layout (`DashboardErrorBoundary`)
- [x] `docs/API_INTEGRATION.md` for student (Phases A–I)
- [x] Vitest: mappers (reference, referral, notification), `buildPropertiesSearchParams`, `profile.schema`, auth redirect
- [x] Notification bell — `GET /notifications`, unread count, mark read
- [x] Prefetch property detail on list card hover
- [x] `usePaginatedList`, inbox/jobs pagers, profile Zod+RHF, reviews UI, coupon redeem

---

## 6. `StudentDataContext` migration strategy

**Problem:** Large localStorage blob duplicates API and causes drift.

**Approach (recommended):**

1. Phases A–C: Keep context for dashboard-only mock; new features use Query.
2. Phase E onward: Move each slice to API (`saved` → queries; `messages` → Phase G).
3. Phase H end: Delete context + `initialStudentData.js` mock payloads.

**Alternative (faster but riskier):** Big-bang remove context in Phase A — not recommended (large diff).

---

## 7. Decisions needed before implementation

Please confirm or adjust:

| # | Decision | Recommendation |
|---|----------|----------------|
| 1 | **Properties pagination UX** | Infinite scroll in list panel (map shows all loaded markers); `limit=20` |
| 2 | **Property detail route** | Add `/properties/[slug]` for SEO + share links (Phase C) |
| 3 | **Phase order** | A → B → C → D → E → F → G → H → I (auth before browse if you prefer logged-in testing: A → D → C → B…) |
| 4 | **SSR vs client-only fetch** | **Client-only** for v1 (match landlord); SSR catalog later if needed |
| 5 | **Google sign-in button** | Hide or disable until OAuth exists (currently decorative) |
| 6 | **Compare saved properties** | Keep client-only compare ids in context until API exists |
| 7 | **Socket in Phase G** | Yes — required for usable chat |
| 8 | **File structure** | `lib/api/` + `lib/services/` vs top-level `api/` — pick one and document |

---

## 8. API ↔ UI mapping (properties search)

Draft mapping for Phase C (subject to backend field names in serializer):

| URL param | API query |
|-----------|-----------|
| `q` | `search` |
| `university` | `universityId` (resolve slug/id from reference data) |
| `area` | `area` |
| `min` / `max` | `minRent` / `maxRent` |
| `roomType` | `propertyType` (enum map) |
| `gender` | `genderType` |
| `verified` | TBD — landlord verified flag if exposed on property |
| `facilities` | TBD — amenity filter if backend supports multi |
| `page` | `page` |
| `sort` | `sortBy` / `sortOrder` |

---

## 9. Out of scope (v1)

- Admin/landlord features on student app
- Full E2E Playwright suite
- OAuth / Google login
- Student posting reviews before backend rules are confirmed
- Replacing static legal/marketing copy with CMS

---

## 10. Approval checklist

Reply with approval or edits:

- [ ] Phase order (§5)
- [ ] Dependencies list (§2)
- [ ] Skeleton / search / pagination standards (§4)
- [ ] Decisions table (§7)
- [ ] OK to create `student/docs/API_INTEGRATION.md` when Phase A starts

Once approved, implementation begins at **Phase A** only unless you request a different starting phase.
