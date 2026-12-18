# BuildSupply API – Java / Spring Boot

Java 21, Spring Boot 3.5, Spring Security, JWT, Spring Data JPA, Flyway and Neon PostgreSQL.

## Configure Neon

1. Open the existing Neon project and select the dedicated `buildsupply` database on the `production` branch.
2. Copy the **pooled** connection details (the hostname includes `-pooler`).
3. Set `DATABASE_URL` in JDBC format: `jdbc:postgresql://<pooled-host>/buildsupply?sslmode=require`.
4. Set `DATABASE_USERNAME` and `DATABASE_PASSWORD` from Neon separately.
5. Set `APP_JWT_SECRET` to a cryptographically random secret of at least 32 bytes.

Generate one locally with:

```bash
openssl rand -base64 64
```

Paste the generated value into `backend/.env` as `APP_JWT_SECRET`. Do not share or commit it.
6. Never commit `.env` or expose these values in frontend variables.

Copy `.env.example` to `.env`, replace the placeholders with your Neon credentials and a strong JWT secret, then load it in your shell before running Spring Boot:

```bash
cp .env.example .env
# Edit .env and enter the Neon pooled host, database username/password,
# and a randomly generated APP_JWT_SECRET.
set -a
source .env
set +a
mvn spring-boot:run
```

## Run locally

Requires Java 21 and Maven 3.9+.

```bash
cd backend
mvn spring-boot:run
```

Flyway applies `src/main/resources/db/migration/V1__initial_schema.sql` automatically on an empty database. The V1 initial schema and V2 quote lifecycle schema for the dedicated Neon `buildsupply` database were applied directly before the application was connected. Therefore, Flyway is configured with `baseline-on-migrate=true` and `baseline-version=2`: it baselines this existing non-empty database at V2 rather than attempting to recreate tables. A truly empty database still executes V1 followed by V2. Hibernate uses `ddl-auto=validate`; it does not generate or mutate tables.

Do not point this application at the Sanchay application's existing databases. Use only the isolated `buildsupply` database.

## Verify the connection

After startup, check:

```bash
curl http://localhost:8080/actuator/health
```

A healthy response confirms the application started and its configured health checks are passing. Review startup logs for Flyway baseline/migration and Hibernate schema-validation messages. Do not paste connection strings, passwords or JWT secrets into tickets or chat.

## API endpoints
- `GET /actuator/health`
- `POST /api/v1/auth/register` – CUSTOMER or SUPPLIER; ADMIN self-registration is blocked
- `POST /api/v1/auth/login`
- `GET /api/v1/categories`
- `GET /api/v1/products`
- `GET /api/v1/products/{slug}`
- `POST /api/v1/contact` – public contact inquiry
- `POST /api/v1/quotes` – CUSTOMER creates a quote request with one or more product items
- `GET /api/v1/quotes` – CUSTOMER lists their own quote requests and supplier responses
- `POST /api/v1/quotes/{requestId}/accept/{supplierQuoteId}` – CUSTOMER accepts a response on their own request
- `GET /api/v1/suppliers/quote-requests` – VERIFIED SUPPLIER views open quote requests (customer notes/contact details are excluded)
- `POST /api/v1/suppliers/quote-requests/{requestId}/quotes` – VERIFIED SUPPLIER submits one response per request
- `GET /api/v1/suppliers/quotes` – VERIFIED SUPPLIER lists their submitted responses
- `POST /api/v1/suppliers/register` – authenticated SUPPLIER
- `GET /api/v1/suppliers/me` – authenticated SUPPLIER
- `POST /api/v1/suppliers/offers` – VERIFIED supplier only
- `PUT /api/v1/suppliers/offers/{offerId}` – VERIFIED supplier updates their own offer only
- `PATCH /api/v1/suppliers/offers/{offerId}/status` – VERIFIED supplier pauses or resumes their own offer only
- `GET /api/v1/admin/suppliers` – ADMIN review queue
- `PATCH /api/v1/admin/suppliers/{id}/status` – ADMIN verification decision
- `POST /api/v1/admin/products` – ADMIN creates canonical product master records

## Admin bootstrap

The first administrator is never created through public signup. For the first controlled backend startup only, set:
- `BOOTSTRAP_ADMIN_EMAIL`
- `BOOTSTRAP_ADMIN_PASSWORD` (minimum 16 characters)
- optionally `BOOTSTRAP_ADMIN_NAME`

The application creates that ADMIN account only if the email does not already exist. Remove the bootstrap password from the deployment environment after the first successful startup. Do not reuse this password elsewhere.

## Example registration
```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"buyer@example.com","password":"change-this-password","fullName":"Demo Buyer","role":"CUSTOMER"}'
```

The API returns a bearer access token. The Next.js frontend exchanges it server-side and stores it in an HttpOnly cookie; browser JavaScript does not receive the token.

## Important MVP security/operational notes
- This is an implementation increment, not a production security certification.
- Supplier accounts start as PENDING. Only ADMIN can verify them; a PENDING supplier cannot publish offers.
- Add email verification, password reset, rate limiting, token revocation/refresh, audit events and an admin UI before public commercial launch.
- Keep production CORS restricted to the actual frontend origin. Frontend-to-backend server proxy calls do not require browser CORS access.
- All money is represented in integer paise. Tax calculations, GSTIN validation and invoice rules require India-specific accounting review.
- Use Neon pooled connection details and keep the Hikari pool small for serverless/container workloads.
