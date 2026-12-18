# BuildSupply MVP

India-first construction materials wholesale marketplace. Working brand name: **BuildSupply**.

## Architecture

- Frontend: Next.js App Router, TypeScript and Tailwind CSS.
- Frontend hosting target: AWS Amplify Hosting.
- Backend: Java 21 + Spring Boot 3 modular monolith (`backend/`).
- Database: Neon PostgreSQL (dedicated `buildsupply` database in the existing Sanchay Neon project).
- ORM and migrations: Spring Data JPA + Flyway.
- Authentication: Spring Security, BCrypt password hashing and JWT stored in an HttpOnly cookie by the Next.js server.
- Payments: Razorpay planned; test mode only until merchant onboarding and signed webhook verification are complete.
- Product images: Amazon S3 planned.

## Implemented in the development branch

- Responsive marketing, category, catalog search/filter and product detail pages.
- Canonical product catalog with supplier-specific offers.
- Contact form persisted through the Spring Boot API.
- Customer and supplier registration/login, authenticated account profile and role-specific workspaces.
- Supplier onboarding with PENDING verification; only VERIFIED suppliers can publish offers or respond to quote requests.
- Admin supplier approval/rejection and canonical product creation.
- Customer quote request creation (first-release UI: one product per request; API/schema support multiple items), request history and supplier response acceptance.
- Supplier quote inbox, response submission and submitted-response history.
- Quote lifecycle backend enforces customer ownership, verified supplier access, request-item isolation, one response per supplier/request, expiry checks and serialized request acceptance.
- Flyway V1 and V2 schemas are present in the dedicated Neon database; V2 adds quote requests, request items, supplier quotes and supplier quote items.
- Next.js server routes proxy authenticated requests to Spring Boot. The backend JWT is not exposed to browser JavaScript.

These are implementation milestones, not a production launch approval. Local Spring Boot → Neon startup, Flyway baseline/history, Hibernate validation and full browser-to-database journeys remain pending until local environment secrets are configured.

## Run the backend

See [backend/README.md](backend/README.md). Requires Java 21 and Maven 3.9+. Configure the Neon pooled JDBC URL, username, password and a random `APP_JWT_SECRET` in `backend/.env` or your shell. Never commit real secrets.

## Run the frontend

1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local`.
3. Set `BUILDSUPPLY_API_URL=http://localhost:8080` for local development.
4. Run `npm install`.
5. Run `npm run dev` and open `http://localhost:3000`.

Available checks: `npm run lint`, `npm run typecheck`, and `npm run build`.

## CI and delivery status

GitHub Actions validates frontend lint, TypeScript and production build, plus backend Maven verification. The current draft PR is [#1](https://github.com/chandramcsr/buildsupply/pull/1). Keep it unmerged until the current checks and local integration testing are reviewed and the repository owner explicitly approves merging.

## Important before public commerce

Before accepting real orders/payments, complete email verification, password reset, rate limiting, admin bootstrap/access review, supplier document/GSTIN verification, inventory reservation, order/refund workflows, Razorpay signed webhook verification, audit logs, monitoring, backups and India-specific GST/HSN/invoicing review. Keep secrets out of source control and frontend-exposed variables.
