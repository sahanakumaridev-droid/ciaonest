# CiaoNest Landlord Portal

Vite + React landlord dashboard — same design system as the admin app.

## Run locally

```bash
npm install
npm run dev
```

Opens on **http://localhost:5174** (admin uses 5173).

## Demo login

- **Email:** `landlord@ciaonest.com`
- **Password:** `123456`

## Modules

| Route | Feature |
|-------|---------|
| `/dashboard` | Overview stats & charts |
| `/listings/*` | Property CRUD, status views, create form |
| `/leads/*` | Student inquiries |
| `/messages` | In-app chat inbox |
| `/vacancy/*` | Room availability |
| `/reviews/*` | Reviews & replies |
| `/complaints/*` | Dispute workflow |
| `/verification/*` | CNIC upload & status |
| `/settings/*` | Account & notifications |

Public: `/signin`, `/register`
