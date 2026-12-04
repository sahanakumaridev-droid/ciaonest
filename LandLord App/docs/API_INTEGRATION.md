# Landlord API integration

Mirrors backend **ResponseTraits** + **ErrorTraits** on the client.

## Layers

```
Page → useQuery / useMutation → api/services/*.js → apiClient (axios.config.js)
```

## try/catch in every service

```javascript
export async function login(credentials) {
  try {
    const response = await apiClient.post('/auth/login', credentials);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}
```

## ResponseTraits (`src/lib/traits/response.traits.js`)

| Method | Use |
|--------|-----|
| `unwrap(body)` | `{ success, data }` → `data` |
| `unwrapPaginated(body)` | `{ success, data[], meta }` → `{ items, meta }` |
| `unwrapWithMessage(body)` | Returns `{ data, message }` |

## ErrorTraits (`src/lib/traits/error.traits.js`)

| Method | Use |
|--------|-----|
| `fromAxios(error)` | Axios/network → `AppError` with `code`, `message`, `statusCode` |
| `normalize(error)` | Same; use in AuthContext / UI |
| `isAppError(value)` | Type guard |

Error codes match backend: `UNAUTHORIZED`, `VALIDATION_ERROR`, `FORBIDDEN`, etc.

## Auth storage

- `cn_landlord_access_token`
- `cn_landlord_refresh_token`

## Phase A ✅

- axios + interceptors (Bearer, 401 refresh)
- auth.service.js
- AuthContext (real login/register/logout)
- TanStack Query provider

## Phase B ✅

- `landlords.service.js` — GET/PATCH `/landlords/me`, POST `/landlords/me/documents`
- `useLandlordProfile`, `useUpdateLandlordProfile`, `useUploadVerificationDocuments`
- Settings account save + notification prefs (email/leads/messages)
- Verification status timeline + document upload

## Phase C ✅

- `properties.service.js` — list, create, submit, archive, delete, analytics
- `usePropertiesList`, property mutations
- Listings tables + create flow wired to API
- Row actions: submit, archive, delete

## Phase D ✅

- `leads.service.js` — GET/PATCH `/leads` (list + status updates)
- `bookings.service.js` — GET/PATCH `/bookings` (list + status workflow)
- Leads inbox (all/new/contacted/closed) with mark contacted/closed actions
- Bookings module (inquiries, scheduled, completed, cancelled) with status actions
- Shared `api/lib/unwrapList.js` for flat vs paginated list responses

## Phase E ✅

- `messages.service.js` — threads, send, mark read (REST for actions only)
- **Socket.IO** at `/socket.io` — `message:new`, `thread:read` (no API polling)
- **Web Push** — `GET/POST /push/*`, service worker `public/sw.js` (tab/browser closed)
- Landlord: `socket.client.js`, `useMessageSocket`, push registration on enable

### VAPID keys (one-time)

```bash
cd backend && node scripts/generate-vapid-keys.js
```

Add output to `backend/.env`, set `VITE_SOCKET_URL=http://localhost:5000` in landlord `.env.local`.

## Phase G ✅

- `GET /landlords/me/overview` — backend aggregates (listings, analytics, leads, ratings, complaints)
- `landlords.service.js` — `getDashboardOverview`
- `notifications.service.js` — list, unread count, mark read, mark all read
- `useDashboardOverview`, `useNotificationsList`, `useNotificationsUnreadCount`
- Dashboard page wired to live stats/charts/recent leads
- Header notification bell wired to API (no mock data)

## Landlord completeness ✅

- **Edit listing** — `PropertyListingForm` (create + edit), `PATCH /properties/:id`
- **Media** — `POST/DELETE /properties/:id/media` (field `images`)
- **Vacancy** — inline edit dialog, `PATCH` available/total rooms
- **Nav badges** — leads, reviews, complaints from `useLandlordNavBadges`
- **Notification prefs** — all toggles sync to `notificationPrefs` (email, leads, messages, reviews, complaints, listingApproval)
- **Forms** — inline validation (Zod + react-hook-form), submit throttle 500ms (`useThrottledSubmit`)
- **Forgot password** — `/forgot-password`, `/reset-password` → `POST /auth/forgot-password`, `POST /auth/reset-password` (role `LANDLORD`)
- **Avatar** — Settings photo upload → `POST /landlords/me/avatar` (field `avatar`)
- **Bookings nav badge** — pending inquiries (`INQUIRY_SENT`) from overview `pendingBookings`

## Phase F ✅

- `reviews.service.js` — list, reply (`PATCH /reviews/:id/reply`)
- `complaints.service.js` — list, detail, add response
- Reviews tables (all / needs reply / replied) + reply dialog
- Complaints tables + detail sheet with response form
