# BuildSupply API – Java / Spring Boot

Java 21, Spring Boot 3.5, Spring Security, JWT, Spring Data JPA, Flyway and Neon PostgreSQL.

## Configure Neon
1. Open the existing project in Neon Console and copy the **pooled** connection details (host includes `-pooler`).
2. Configure a JDBC URL in this format: `jdbc:postgresql://<pooled-host>/<database>?sslmode=require`.
3. Set `DATABASE_USERNAME` and `DATABASE_PASSWORD` separately from the Neon connection details.
4. Set `APP_JWT_SECRET` to a cryptographically random secret of at least 32 bytes.
5. Never commit `.env` or expose these values in frontend variables.

Copy `.env.example` to `.env`, then load it in your shell before running Spring Boot:

```bash
set -a
source .env
set +a
mvn spring-boot:run
```

Alternatively, `docker compose up --build` reads the backend `.env` file.

## Run locally
Requires Java 21 and Maven 3.9+.

```bash
cd backend
mvn spring-boot:run
```

Flyway applies `src/main/resources/db/migration/V1__initial_schema.sql` automatically. Hibernate uses `ddl-auto=validate`; it will not generate or mutate tables.

## API endpoints
- `GET /actuator/health`
- `POST /api/v1/auth/register` – CUSTOMER or SUPPLIER; ADMIN self-registration is blocked
- `POST /api/v1/auth/login`
- `GET /api/v1/categories`
- `GET /api/v1/products`
- `GET /api/v1/products/{slug}`
- `POST /api/v1/contact` – public contact inquiry
- `POST /api/v1/suppliers/register` – authenticated SUPPLIER
- `GET /api/v1/suppliers/me` – authenticated SUPPLIER
- `POST /api/v1/suppliers/offers` – VERIFIED supplier only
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
curl -X POST http://localhost:8080/api/v1/auth/register \\
  -H 'Content-Type: application/json' \\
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
