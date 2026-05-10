# SafeGuard — Women Safety Alert System

A production-ready, full-stack women's safety platform featuring real-time SOS alerts, GPS location sharing, trusted contact management, community-reported danger zones, and an admin dashboard.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | NestJS v11, TypeScript, Sequelize ORM, PostgreSQL |
| Auth | JWT (15 min access + 7 day refresh), Passport, bcrypt (16 rounds) |
| Realtime | Socket.io via @nestjs/websockets |
| SMS | Twilio SDK |
| Email | Nodemailer via @nestjs-modules/mailer |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS |
| Maps | Leaflet.js + React-Leaflet v5 |
| State | Zustand with persist middleware |
| HTTP | Axios with JWT interceptors |

---

## Prerequisites

- Node.js 20+
- pnpm 10+  (`corepack enable && corepack prepare pnpm@10.18.3 --activate`)
- PostgreSQL 15+

---

## Quick Start

### 1. Clone and install backend dependencies

```bash
pnpm install
```

### 2. Configure backend environment

```bash
cp .env.example .env
```

Edit `.env` with your values (see [Environment Variables](#environment-variables)).

### 3. Create the PostgreSQL database

```sql
CREATE DATABASE women_safety_db;
```

Or via CLI:

```bash
pnpm db:create
```

### 4. Run migrations

```bash
pnpm db:migrate
```

### 5. Seed database (admin user + sample danger zones)

```bash
pnpm db:seed:all
```

Default admin credentials: `admin@safeguard.com` / `Admin@123456`

### 6. Start the backend

```bash
# Development (watch mode)
pnpm start:dev

# Production
pnpm build
pnpm start:prod
```

Backend runs at `http://localhost:3000`  
Swagger API docs: `http://localhost:3000/api/v1/docs`

### 7. Install and configure frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:
```
VITE_API_URL=http://localhost:3000/api/v1
VITE_SOCKET_URL=http://localhost:3000
VITE_API_KEY=your-api-key-from-backend-env
```

### 8. Start the frontend

```bash
# Development
npm run dev

# Production build
npm run build
```

Frontend runs at `http://localhost:5173`

---

## Environment Variables

### Backend (`.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `3000` |
| `DATABASE_DIALECT` | DB dialect | `postgres` |
| `DATABASE_HOST` | DB host | `localhost` |
| `DATABASE_PORT` | DB port | `5432` |
| `DATABASE_NAME` | DB name | `women_safety_db` |
| `DATABASE_USERNAME` | DB user | `postgres` |
| `DATABASE_PASSWORD` | DB password | `password` |
| `JWT_SECRET` | Access token secret (32+ chars) | `super-secret-32-chars-min` |
| `JWT_EXPIRES_IN` | Access token TTL | `15m` |
| `JWT_REFRESH_SECRET` | Refresh token secret | `another-super-secret` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | `7d` |
| `API_KEY_VALUES` | Comma-separated API keys | `key1,key2` |
| `FRONTEND_URL` | CORS origin | `http://localhost:5173` |
| `TWILIO_ACCOUNT_SID` | Twilio account SID | `ACxxxxxxxx` |
| `TWILIO_AUTH_TOKEN` | Twilio auth token | `xxxxxxxx` |
| `TWILIO_PHONE_NUMBER` | Twilio from number (E.164) | `+15005550006` |
| `EMAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USERNAME` | SMTP user | `you@gmail.com` |
| `EMAIL_PASSWORD` | SMTP password / app password | `xxxx xxxx xxxx xxxx` |
| `EMAIL_SENDER` | From address | `SafeGuard <you@gmail.com>` |
| `THROTTLE_TTL` | Rate limit window (ms) | `60000` |
| `THROTTLE_LIMIT` | Max requests per window | `60` |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |
| `VITE_SOCKET_URL` | Socket.io server URL |
| `VITE_API_KEY` | Matches backend `API_KEY_VALUES` entry |

---

## API Endpoints

Full interactive documentation is available at `/api/v1/docs` when the server is running.

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/auth/sign-up` | Register |
| POST | `/api/v1/auth/sign-in` | Login |
| POST | `/api/v1/auth/sign-out` | Logout |
| POST | `/api/v1/auth/refresh` | Refresh access token |

### Users
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/users/me` | Get own profile |
| PATCH | `/api/v1/users/me` | Update profile |
| POST | `/api/v1/users/me/photo` | Upload profile photo |
| DELETE | `/api/v1/users/me` | Delete account |

### Trusted Contacts
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/trusted-contacts` | List contacts |
| POST | `/api/v1/trusted-contacts` | Add contact (max 5) |
| PATCH | `/api/v1/trusted-contacts/:id` | Update contact |
| DELETE | `/api/v1/trusted-contacts/:id` | Remove contact |

### SOS Alerts
| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/sos/trigger` | Trigger SOS (sends SMS + email) |
| GET | `/api/v1/sos/my-alerts` | Alert history |
| PATCH | `/api/v1/sos/:id/resolve` | Mark alert resolved |

### Danger Zones
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/danger-zones` | List approved zones |
| POST | `/api/v1/danger-zones` | Report new zone |
| PATCH | `/api/v1/danger-zones/:id/upvote` | Upvote a zone |

### Notifications
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/notifications` | List notifications |
| PATCH | `/api/v1/notifications/:id/read` | Mark as read |

### Admin (role: ADMIN required)
| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/admin/dashboard` | Stats |
| GET | `/api/v1/admin/users` | Paginated user list |
| PATCH | `/api/v1/admin/users/:id/block` | Block user |
| PATCH | `/api/v1/admin/users/:id/unblock` | Unblock user |
| GET | `/api/v1/admin/danger-zones/pending` | Pending zones |
| PATCH | `/api/v1/admin/danger-zones/:id/approve` | Approve zone |
| PATCH | `/api/v1/admin/danger-zones/:id/reject` | Reject zone |

---

## WebSocket Events

Connect to `ws://localhost:3000/safety` with `auth: { token: '<jwt>' }`.

| Event | Direction | Payload |
|---|---|---|
| `sos:triggered` | Server → client | `SosAlert` object |
| `sos:resolved` | Server → client | `SosAlert` object |
| `notification:new` | Server → client | `Notification` object |
| `danger-zone:approved` | Server → client | `DangerZone` object |

Admin users are automatically joined to the `admin-room` and receive all events.

---

## Frontend Pages

| Route | Access | Description |
|---|---|---|
| `/` | Public | Landing page |
| `/login` | Public | Sign in |
| `/register` | Public | Create account |
| `/map` | Public | Safety map (view zones) / report zones (auth required) |
| `/dashboard` | Auth | SOS button, contacts sidebar, notifications |
| `/trusted-contacts` | Auth | Manage up to 5 trusted contacts |
| `/alerts` | Auth | SOS alert history timeline |
| `/notifications` | Auth | All notifications |
| `/profile` | Auth | Edit profile, change password, delete account |
| `/admin` | Admin | Stats, pending zones, live SOS feed, user management |

---

## Database Migrations

```bash
# Run all pending migrations
pnpm db:migrate

# Undo last migration
pnpm db:migrate:undo

# Run all seeders
pnpm db:seed:all
```

---

## Security Features

- Helmet HTTP security headers
- CORS restricted to `FRONTEND_URL`
- Rate limiting via `@nestjs/throttler`
- JWT stored in `Authorization: Bearer` header (not cookies, XSS-safe)
- bcrypt with 16 rounds
- Class-validator DTOs (whitelist + forbidNonWhitelisted)
- Multer file type validation (JPEG/PNG/WebP, 5 MB max)
- SQL injection safe via Sequelize parameterized queries
- RBAC via `@Roles()` decorator + `RolesGuard`
- Blocked users rejected at auth layer

---

## Project Structure

```
women-safety-app/
├── src/                        # NestJS backend
│   ├── database/
│   │   ├── models/             # Sequelize models
│   │   └── repositories/      # Repository pattern
│   ├── routes/v1/              # REST controllers + services
│   ├── gateways/safety/        # Socket.io gateway
│   ├── services/
│   │   ├── authorization/      # JWT, Passport strategies, guards
│   │   ├── email/              # Nodemailer service
│   │   └── twilio/             # Twilio SMS service
│   └── decorators/             # @CurrentUser, @Roles, @ApiKey
├── sequelize/
│   ├── migrations/             # Database migrations
│   └── seeders/                # Seed data
├── frontend/                   # React + Vite frontend
│   └── src/
│       ├── pages/              # Route-level components
│       ├── components/         # Shared components
│       ├── store/              # Zustand stores
│       ├── lib/                # Axios + Socket.io setup
│       └── types/              # TypeScript interfaces
└── uploads/                    # Profile photo storage (git-ignored)
```
