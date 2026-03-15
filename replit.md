# CRAD Management System

## Overview

Center for Research and Development Management System — a full-stack academic research management platform with role-based access control, research clearance workflows, payment verification, adviser assignments, review/approval, and event scheduling.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/crad-system)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: Session-based (express-session, cookie)
- **Build**: esbuild (CJS bundle)

## User Roles & Credentials (Demo)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@crad.edu | admin123 |
| Adviser | adviser@crad.edu | adviser123 |
| Adviser 2 | adviser2@crad.edu | adviser123 |
| Staff | staff@crad.edu | staff123 |
| Student | student@crad.edu | student123 |
| Student 2 | student2@crad.edu | student123 |

## System Modules

1. **Research Clearance** — Students submit proposals with title, department, description, budget, and file upload
2. **Payment Management** — Students upload payment receipts; Staff verifies payments
3. **Adviser Assignment** — Staff assigns advisers after payment verification; status changes to "Under Review"
4. **Review & Approval** — Advisers review and recommend; Staff/Admin make final approval decision
5. **Events & Announcements** — Staff creates events/announcements; all users receive notifications

## Status Flow

`pending_payment` → `payment_verified` → `under_review` → `pending_defense` → `for_final_approval` → `approved` / `rejected`

- **pending_defense**: Adviser approved the research; staff schedules final defense date, student submits defense grade
- **for_final_approval**: Student submitted defense grade; staff makes final approve/reject decision

## Role-Based Dashboards

- **Student**: Submit Research, My Requests, Status Tracking, Notifications
- **Adviser**: Assigned Reviews, Review Management, Notifications
- **Staff**: Payment Verification, Assign Adviser, Final Approval, Announcements, Repository
- **Admin**: Full access — Users, All Requests, Payments, Final Approval, Reports, Audit Logs

## Structure

```text
artifacts/
├── api-server/           # Express API (auth, research, payments, reviews, events, etc.)
│   └── src/
│       ├── routes/       # All API routes
│       └── lib/          # Auth middleware + notification helpers
└── crad-system/          # React frontend
    └── src/
        ├── pages/        # All pages per role/module
        └── components/   # Layout, ProtectedRoute, StatusBadge, etc.

lib/
├── api-spec/             # OpenAPI spec (openapi.yaml)
├── api-client-react/     # Generated React Query hooks
├── api-zod/              # Generated Zod schemas
└── db/
    └── src/schema/       # Drizzle ORM table definitions
        ├── users.ts
        ├── research.ts
        ├── payments.ts
        ├── reviews.ts
        ├── events.ts
        ├── announcements.ts
        ├── notifications.ts
        ├── repository.ts
        └── audit.ts
```

## API Endpoints

All endpoints under `/api/`:
- `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `GET|POST /users`, `GET|PUT|DELETE /users/:id`
- `GET|POST /research`, `GET|PUT /research/:id`, `POST /research/:id/assign-adviser`, `POST /research/:id/schedule-defense`, `POST /research/:id/submit-defense-grade`, `POST /research/:id/final-approval`
- `GET|POST /payments`, `GET /payments/:id`, `POST /payments/:id/verify`
- `GET|POST /reviews`, `GET /reviews/:id`
- `GET|POST /events`, `GET|PUT|DELETE /events/:id`, `POST /events/:id/confirm`
- `GET|POST /announcements`, `DELETE /announcements/:id`
- `GET /notifications`, `POST /notifications/:id/read`, `POST /notifications/read-all`
- `GET|POST /repository`
- `GET /reports/summary`
- `GET /audit-logs`
