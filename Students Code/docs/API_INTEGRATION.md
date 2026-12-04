# Student API integration

Phased plan: **[IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)**

## Phase A ✅ — Infrastructure & auth

### Dependencies

- `axios`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `sonner`
- `emoji-picker-react` (already present — used in message composer, same as landlord)

### Layers

```
Page → useQuery / useMutation → lib/api/services/*.js → lib/api/axios.config.js
```

### Auth storage

- `cn_student_access_token`
- `cn_student_refresh_token`

### Env

Copy `student/.env.local.example` → `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

Backend `STUDENT_APP_URL` should match `http://localhost:3000` for password reset emails.

## Phase D ✅ — Auth UX polish

- Validation: `lib/validation/auth.schema.js` (sign-in, sign-up, forgot, reset)
- Forms: `components/auth/SignInForm.jsx`, `SignUpForm.jsx` (modal); RHF + zodResolver
- Password reset: `/forgot-password`, `/reset-password?token=…` → `POST /auth/forgot-password` / `reset-password` with `role: STUDENT`
- Redirect: `lib/auth/redirect.js` — `?redirect=` after login; unauthenticated dashboard → home with redirect param
- `AuthRedirectHandler` in `SiteLayout` opens modal when `redirect` or `auth=signin` is present

### Demo login

- Email: `student@ciaonest.com`
- Password: `123456`

## Phase B ✅ — Reference data (home)

- `GET /universities?isActive=true` → university slider (`accentColor`, `logoUrl`, areas, `propertyCount`)
- `GET /cities` + `GET /areas?cityId=` → major areas grid (featured city: Lahore slug preferred)
- Mappers: `lib/mappers/reference.mapper.js`
- Hooks: `hooks/queries/useReferenceHome.js`

## Phase C ✅ — Properties browse

- `GET /properties` with server pagination, search, city/area/universityId, rent, type, gender, sort
- `GET /properties/slug/:slug` — shareable detail page
- Infinite scroll via **Load more** (20 per page)
- URL sync: `q`, `city`, `area`, `universityId`, `min`/`max`, `roomType`, `gender`, `verified`, `facilities`, `sort`

## Phase E ✅ — Saved & property actions

- Services: `properties.service.js` (`listSaved`, `saveProperty`, `unsaveProperty`, `reportProperty`), `leads.service.js` (`trackLead`)
- Hooks: `useSavedProperties`, `useTrackLead`
- `StudentDataContext` — wishlist from API; `toggleSave` invalidates property queries
- UI: save heart on list cards + detail; `/dashboard/saved` from API; `PropertyReportDialog`; `PropertyContactBar` (WhatsApp/phone/message)

## Phase F ✅ — Bookings

- `bookings.service.js` — `listBookings`, `createBooking`, `updateBooking` (student cancel → `CANCELLED`)
- Hooks: `useBookingsList` (paginated dashboard), `useBookingsSummary` (nav badge), `useBookingMutations`
- `PropertyInquiryDialog` + **Send inquiry** on property detail and browse cards
- `/dashboard/bookings` — real listings with property image, status pills, pagination

## Phase G ✅ — Messages

- `messages.service.js` — `listThreads`, `createThread`, `getThread`, `sendMessage`, `markThreadRead`
- Hooks: `useMessageThreads`, `useMessageThread`, `useSendMessage`, `useMarkThreadRead`, `useCreateMessageThread`
- Realtime: `socket.io-client`, `lib/api/socket.client.js`, `MessageRealtimeProvider`, `useMessageSocket`
- `/dashboard/messages?thread=` — inbox; `?propertyId=` opens or creates thread
- Env: `NEXT_PUBLIC_SOCKET_URL` (see `.env.local.example`)

## Phase H ✅ — Profile, referrals, jobs, support

- Services: `students.service.js`, `referrals.service.js`, `jobs.service.js`, `coupons.service.js`, `complaints.service.js`, `reviews.service.js`
- Mappers: `lib/mappers/student.mapper.js`, `referral.mapper.js`
- Hooks: `useStudentProfile`, `useUpdateStudentProfile`, `useReferralStats`, `useReferralInvite`, `useJobsList`, `useJobApplications`, `useComplaintsList`, `useCouponValidate`, complaint/job mutations
- Pages: `/dashboard/profile`, `/dashboard/settings`, `/dashboard/referrals`, `/dashboard/jobs`, `/dashboard/support`
- Overview referral credits from `GET /referrals/me` (not localStorage)
- `StudentDataContext` — local-only: compare list, activity feed, last search

## Phase I ✅ — Polish

- `DashboardErrorBoundary` on `/dashboard/*` layout
- `usePaginatedList` + `ListPager` — messages inbox (search + pages), jobs list
- `GET /notifications` — bell dropdown, unread badge, mark read / read-all
- Profile — `lib/validation/profile.schema.js` + RHF (`ProfileContent`)
- Reviews — `/dashboard/reviews` (list + submit)
- Coupons — validate + redeem in settings
- Overview — API activity feed, `DashboardOverviewSkeleton`, recommendations from `GET /properties`
- Prefetch — property detail on browse card hover
- Env — `NEXT_PUBLIC_UPLOADS_BASE_URL` in `.env.local.example`

### Tests

```bash
cd student && npm run test
```
