# TurfBook React Frontend

A modern React + Vite prototype frontend built strictly for the supplied turf-booking backend endpoints.

## Implemented API endpoints

### Public

- `GET /api/slots?date=YYYY-MM-DD`
- `POST /api/bookings`
- `GET /api/bookings/{booking_id}`

### Admin (JWT)

- `POST /api/admin/login`
- `GET /api/admin/bookings`
- `GET /api/admin/bookings?date=YYYY-MM-DD`
- `DELETE /api/admin/bookings/{booking_id}`

No tutor, HOD, seminar hall or additional backend endpoints are assumed by this frontend.

## Main screens

- Public turf booking page
- Live slot availability cards
- Booking form using the exact required fields
- Public booking status lookup
- Admin JWT login
- Admin dashboard with optional date filter
- Admin booking cancellation
- Responsive mobile and desktop design

## Requirements

- Node.js 20 or newer
- npm
- Your backend running locally, normally at `http://127.0.0.1:5000`

## Run locally

Open this folder in VS Code, then run:

```powershell
npm install
npm run dev
```

The React frontend opens at:

```text
http://127.0.0.1:5173
```

The Vite development server proxies `/api` to:

```text
http://127.0.0.1:5000
```

Therefore, start the backend before using the frontend.

## Environment configuration

Copy `.env.example` to `.env` when you need to change the backend location:

```env
VITE_API_BASE_URL=
VITE_DEV_PROXY_TARGET=http://127.0.0.1:5000
```

### Local development

Keep `VITE_API_BASE_URL` blank and use `VITE_DEV_PROXY_TARGET`.

### Production deployment

Set `VITE_API_BASE_URL` to the complete backend URL, for example:

```env
VITE_API_BASE_URL=https://api.example.com
```

Your production backend must then allow requests from the deployed frontend domain, or both should be served behind the same reverse proxy.

## Build and debugging checks

```powershell
npm run lint
npm run build
```

The production output is created in the `dist` folder.

## Expected backend response flexibility

The API adapter accepts common response shapes such as:

- A direct array of slots/bookings
- `{ "slots": [...] }`
- `{ "bookings": [...] }`
- `{ "data": ... }`

The login response must include one of:

- `access_token`
- `token`
- `jwt`

The frontend sends the admin token using:

```http
Authorization: Bearer <token>
```
