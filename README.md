# Medorex Clinic — Backend API

Node.js + Express + MongoDB (Mongoose) REST API for the Medorex Clinic frontend.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env`:
   - `MONGODB_URI` — your Atlas connection string. **Keep the database name
     (e.g. `medorexClinic`) unique** so this project's collections never mix
     with your other two projects on the same cluster. One cluster can host
     many separate databases safely — nothing else needs to change.
   - `JWT_SECRET` — any long random string.
   - `CLIENT_URLS` — comma-separated list of frontend origins allowed by CORS
     (defaults already match the Vite dev server ports).

3. **Seed the database** (populates medicines, doctors, categories, health
   packages, FAQs, testimonials, offers — the same data the frontend was
   already showing from its mock JSON files)
   ```bash
   npm run seed
   ```
   To wipe those collections instead: `npm run seed:destroy`
   (This only ever touches catalog data — it never touches `users`, `orders`,
   or `appointments`, so real customer data is always safe.)

4. **Run the server**
   ```bash
   npm run dev     # with auto-restart (nodemon)
   npm start       # plain node
   ```
   Server starts on `http://localhost:5000` by default.
   Health check: `GET /health`

## API overview

All routes are prefixed with `/api/v1`.

| Resource | Routes |
|---|---|
| Auth | `POST /auth/signup`, `/auth/verify-otp`, `/auth/resend-otp`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `GET /auth/me` |
| Medicines | `GET /medicines` (search/filter/sort/pagination via query params), `GET /medicines/:id`, `GET /medicines/:id/related`, `POST /medicines/:id/reviews` 🔒 |
| Doctors | `GET /doctors`, `GET /doctors/meta/specializations`, `GET /doctors/:id`, `POST /doctors/:id/reviews` 🔒 |
| Categories | `GET /categories` |
| Health Packages | `GET /health-packages`, `GET /health-packages/:id` |
| FAQs | `GET /faqs` |
| Testimonials | `GET /testimonials` |
| Offers | `GET /offers` |
| Users | `GET /users/me` 🔒, `PUT /users/me` 🔒, `POST/PUT/DELETE /users/me/addresses` 🔒, `GET /users/me/wishlist` 🔒, `POST /users/me/wishlist/:medicineId` 🔒 |
| Orders | `POST /orders` 🔒, `GET /orders` 🔒, `GET /orders/:id` 🔒 |
| Appointments | `POST /appointments` 🔒, `GET /appointments` 🔒, `GET /appointments/:id` 🔒, `PUT /appointments/:id/cancel` 🔒 |
| Prescriptions | `POST /prescriptions/upload` 🔒 (multipart, field name `files`) |

🔒 = requires `Authorization: Bearer <token>` header (token returned from
signup-verify or login).

## Auth flow (matches the frontend's screens exactly)

- **Signup** → `POST /auth/signup` creates an unverified account and "sends"
  a 4-digit OTP. In dev mode (`OTP_DEV_MODE=true`) the OTP is returned in the
  response as `devCode` and logged to the console — there's no real SMS
  gateway wired up yet, so use that value on the OTP screen.
- **Verify OTP** → `POST /auth/verify-otp` with `{ phone, otp, purpose: "signup" }`
  marks the account verified and returns a JWT — this is the point the
  frontend should log the user in.
- **Login** → `POST /auth/login` with `{ phone, password }`.
- **Forgot password** → `POST /auth/forgot-password` sends a reset OTP the
  same way. `POST /auth/reset-password` with `{ phone, otp, newPassword }`
  completes it.

## Connecting the frontend

In `medorex-clinic/.env`, set:
```
VITE_API_BASE_URL=http://localhost:5000/api/v1
```
Then in each `src/services/*.js` file, swap the mocked `Promise` resolution
for the commented-out `apiClient.get/post(...)` line — the function
signatures were written to match this API's request/response shapes exactly,
so it should be close to a drop-in swap.

## Notes on production readiness

- Passwords are hashed with bcrypt; OTPs are hashed before storage too.
- All order totals are recalculated server-side from the database — the
  client's cart numbers are never trusted directly.
- Prescription files are stored on local disk under `/uploads/prescriptions`
  for now; swap `src/config/multer.js` for an S3/Cloudinary upload when
  you're ready to deploy somewhere without persistent local storage (e.g.
  most serverless/container hosts).
- No real SMS gateway is connected — `src/utils/otp.js` has a clearly marked
  spot to plug one in (Twilio, MSG91, etc.) later.
