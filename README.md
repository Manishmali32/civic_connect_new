# CivicConnect – Smart Citizen Complaint Management

Citizens report civic problems (potholes, drainage, garbage, water, street lights, traffic…) with a photo and a GPS-assisted map location, then track them to resolution. Admins triage, assign departments and update status.

**Stack:** Spring Boot 3.3 / Java 21 / PostgreSQL (REST API, session-cookie auth) + React 19 / Vite / Tailwind / React Router / Axios / Recharts / React-Leaflet (OpenStreetMap + Nominatim).

## Project layout
```
pom.xml, src/main/java/com/civicconnect/   Spring Boot API
  controller/api/   REST controllers (public, auth, citizen, admin) + ApiExceptionHandler
  config/           SecurityConfig (CORS, CSRF cookie, JSON login), DataInitializer (roles, admin, departments)
  entity/ repository/ service/ dto/        domain layer (Department, ComplaintStatusHistory, Notification added)
frontend/           React app (src/pages, components, services, context, routes, layouts)
Dockerfile, docker-compose.yml, .env.example
```

## Run locally
Prerequisites: Java 21, Maven 3.9+, PostgreSQL, Node 20+.

```bash
# 1. database
createdb civicconnect_db            # or: CREATE DATABASE civicconnect_db;

# 2. backend (http://localhost:8080) – defaults: postgres/postgres on localhost
mvn spring-boot:run

# 3. frontend (http://localhost:5173, proxies /api and /uploads to :8080)
cd frontend && npm install && npm run dev
```
Open http://localhost:5173. Tables are created by Hibernate (`ddl-auto=update`).

**Default admin:** `admin@civicconnect.com` / `Admin@123` – created on first start. **Change it** via `ADMIN_EMAIL` / `ADMIN_PASSWORD` before first run in any shared environment.

## Environment variables (backend)
`DB_HOST, DB_PORT, DB_NAME, DB_USERNAME, DB_PASSWORD, DB_SSLMODE, PORT, UPLOAD_DIR, ADMIN_EMAIL, ADMIN_PASSWORD, CORS_ALLOWED_ORIGINS, SESSION_COOKIE_SECURE, MAIL_ENABLED`
Frontend (optional, `frontend/.env.example`): `VITE_NOMINATIM_URL`, `VITE_NOMINATIM_EMAIL`.

## Map & location
"Use My Current Location" uses the browser Geolocation API only on click (never assumed); if denied or unavailable you get a clear message and can click the map, drag the pin, or search a place. Coordinates and address are submitted with the complaint. Geolocation needs HTTPS in production (localhost is exempt). Address lookup uses Nominatim following its policy: serialized requests ≥1.1 s apart, caching, search only on explicit submit, debounced reverse geocoding. For heavy traffic use your own Nominatim instance (`VITE_NOMINATIM_URL`).

## API summary
- Public: `GET /api/public/stats`, `GET /api/public/csrf`
- Auth: `POST /api/auth/register`, `POST /api/auth/login` (form `email`,`password`), `POST /api/auth/logout`, `GET /api/auth/me`
- Citizen: `/api/citizen/stats`, `/complaints` (GET, POST multipart), `/complaints/{id}`, `PUT /profile`, `/notifications`, `/notifications/unread-count`, `/notifications/{id}/read`, `/notifications/read-all`
- Admin: `/api/admin/stats?days=`, `/departments`, `/complaints` (paged, filters), `/complaints/map`, `/complaints/{id}`, `PATCH …/status`, `PATCH …/department`, `DELETE …/{id}`

Auth is the session cookie (JSESSIONID) with CSRF cookie `XSRF-TOKEN` / header `X-XSRF-TOKEN`; the SPA handles this automatically. Responses use DTOs – password hashes are never exposed.

## Deploy (Docker)
```bash
cp .env.example .env   # set DB_PASSWORD and ADMIN_PASSWORD
docker compose up --build
```
Open http://localhost. Only the nginx container is published; it serves the SPA and proxies `/api` and `/uploads` to the backend (same origin, so cookies/CSRF work). In production put TLS in front, set `SESSION_COOKIE_SECURE=true` and `CORS_ALLOWED_ORIGINS` to your site URL.

## What changed from the original
- Thymeleaf UI, MVC controllers, templates/static and the HTML error handler were **removed**, replaced by the React app and JSON API (auth, entities, repositories and services were kept; additions listed above).
- New: departments (seeded, manual assignment), dated status history, in-app notifications, lat/lng validation, upload validation by file signature (JPEG/PNG/GIF/WebP), admin analytics and map.
- The old Contact page form never sent anything, so it was replaced with contact details.
- Single active session per user (`maximumSessions(1)`) is preserved.
- AI features (`AiComplaint*`) are untouched and not wired into the UI – deliberately deferred.

## Verification status
Frontend: lint and production build pass; a 28-step browser end-to-end run (Playwright) passed against a stub of the API contract with mocked map/geocoding. The Java backend could not be compiled in the authoring environment (no Maven access), so run `mvn -DskipTests compile` first and fix anything it reports.
