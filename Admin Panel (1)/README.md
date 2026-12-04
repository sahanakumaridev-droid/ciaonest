# CiaoNest Admin

Operations portal for platform admins — moderation, reference data, jobs, coupons.

## Docs

| Document | Description |
|----------|-------------|
| [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) | **Master plan** — phases, reference data (cities/areas/universities), schema, checklist |
| [docs/API_INTEGRATION.md](./docs/API_INTEGRATION.md) | API wiring status and conventions |

## Dev

```bash
cd admin
yarn install
yarn dev
```

API backend: `http://localhost:5000/api/v1` (see `backend/`).

Demo: `admin@ciaonest.com` / `123456`

## Stack

- Vite + React 19
- React Router 7
- Tailwind CSS 4
- (Planned) axios + TanStack Query — see implementation plan Phase A
