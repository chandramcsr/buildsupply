# BuildSupply – Project Task Tracker

Last updated: 2026-12-18

This is the central working backlog. A checked item means it has been implemented and independently verified. Keep this file current across work sessions.

## Current status

- [x] Initial MVP repository and application scaffold committed to `main`.
- [x] Development implementation is on `chore/ci-build-validation`.
- [x] Draft PR #1 is open and intentionally unmerged: https://github.com/chandramcsr/buildsupply/pull/1
- [x] Next.js storefront, catalog, account, supplier and admin workspaces implemented on the development branch.
- [x] Customer/supplier quote lifecycle APIs and frontend workflows implemented on the development branch.
- [x] Dedicated `buildsupply` database created inside the existing Sanchay Neon project.
- [x] V1 base schema and V2 quote lifecycle schema applied to the Neon `production` branch; all ten application tables and V2 constraints were verified read-only.
- [x] Flyway configured to baseline the pre-existing Neon schema at version 2; Spring Boot startup behavior remains to be verified.
- [x] CI run #142 passed on commit `b901b06` (frontend production build and backend Maven verify).
- [x] CI run #189 passed frontend lint, TypeScript type-check, Next.js production build and backend Maven verification on commit `8da00b0`.
- [x] CI run #198 passed the same checks plus nine backend unit tests on commit `5d9acca`.
- [ ] Configure local environment secrets, start Spring Boot and verify Neon connectivity, Flyway history and Hibernate schema validation.
- [ ] Complete local frontend → Next.js API routes → Spring Boot → Neon end-to-end testing.
- [ ] Choose and cost backend hosting; deployment has not started.

## 1. CI, repository and delivery

- [x] GitHub Actions workflow runs on pull requests targeting `main` and pushes to `main` / `chore/**`.
- [x] Frontend production build and backend Maven verification passed in CI run #142.
- [x] Add ESLint configuration and explicit frontend lint/type-check CI steps.
- [ ] Verify the new lint and type-check steps in the next CI run; fix any findings.
- [ ] Add and commit a package lockfile, then change CI installation from `npm install` to `npm ci`.
- [ ] Review GitHub Actions permissions, triggers, action versions and dependency updates.
- [ ] Review PR #1 diff and all checks; keep draft until owner explicitly approves merge.
- [ ] Do not merge PR #1 without explicit owner approval.

## 2. Neon database and persistence

- [x] Use the existing Sanchay Neon project with a dedicated isolated `buildsupply` database.
- [x] Apply V1 initial schema and verify users, suppliers, categories, products, supplier offers and contact messages.
- [x] Verify eight seed catalog categories.
- [x] Validate V2 quote lifecycle DDL on a temporary Neon branch before production application.
- [x] Apply approved V2 migration to the Neon `production` branch and verify quote tables, foreign keys, indexes, uniqueness and check constraints.
- [x] Keep Hibernate in `ddl-auto: validate`; no automatic schema generation.
- [ ] Configure local pooled JDBC URL, username and password in ignored `backend/.env`.
- [ ] Start Spring Boot and verify successful Neon connection.
- [ ] Verify Flyway creates `flyway_schema_history` and baselines the pre-existing schema at V2.
- [ ] Verify Hibernate schema validation passes against the live database.
- [ ] Exercise CRUD and constraints for users, suppliers, products, offers, contact messages and quotes.
- [ ] Review catalog and supplier-offer query indexes and pagination.
- [ ] Define backup, restore test and migration recovery procedure.

## 3. Backend – Java 21 / Spring Boot

- [x] Modular monolith foundation with Spring Web, Validation, Security, JPA, Flyway and PostgreSQL.
- [x] Customer/supplier registration and login; public ADMIN self-registration blocked.
- [x] Supplier onboarding and VERIFIED-only offer publishing.
- [x] Admin supplier verification and canonical product creation endpoints.
- [x] Quote request, quote item, supplier quote and supplier quote item entities/repositories.
- [x] Customer quote create/history/accept APIs.
- [x] Supplier quote inbox/submit/history APIs.
- [x] Customer ownership and role checks; supplier VERIFIED gating.
- [x] Supplier-facing quote request projection omits customer notes/contact fields.
- [x] Supplier responses restricted to items on the target request; one response per supplier/request.
- [x] Request row locking for supplier submissions and acceptance; expired requests/responses rejected.
- [x] Quote service unit tests for role guards, unknown users, cross-customer acceptance and invalid cross-request item references.
- [x] Add supplier-offer authorization tests: unverified supplier denied, cross-supplier update denied, verified owner can update; all passed in CI run #198.
- [ ] Expand quote tests for duplicate supplier response, expired request/response, acceptance race, multiple supplier responses and request state transitions.
- [ ] Verify endpoint response/error contracts locally against PostgreSQL.
- [ ] Add PostgreSQL-backed repository/integration tests.
- [ ] Add API pagination, filtering and sorting for catalog and supplier offers.
- [ ] Improve product search by name, category, brand/specification and location.
- [ ] Review money/quantity precision and integer-paise handling end-to-end.
- [ ] Add consistent validation/error response format and OpenAPI/Swagger.
- [ ] Add inventory reservation, delivery/serviceability and idempotency before order checkout.

## 4. Authentication, authorization and security

- [x] BCrypt password hashing and signed JWT authentication.
- [x] JWT is stored in an HttpOnly cookie by the Next.js server; browser JavaScript does not receive the token.
- [x] Cookie uses SameSite=Lax and Secure in production.
- [x] Admin bootstrap is supported through one-time environment variables.
- [ ] Verify registration/login/profile/logout end-to-end.
- [ ] Review CSRF protections for same-origin Next.js mutation routes and cookie settings.
- [ ] Verify token expiry, logout behavior and invalid/expired token handling.
- [ ] Add email verification and resend flow.
- [ ] Add password reset/change flow with secure expiring tokens.
- [ ] Add rate limiting and abuse protection for login, registration and public contact endpoints.
- [ ] Define token revocation/refresh strategy.
- [ ] Bootstrap the first admin securely; remove bootstrap password after first successful startup.
- [ ] Add admin audit events for supplier verification and catalog changes.
- [ ] Review security headers, CORS, dependency vulnerabilities and personal-data logging.

## 5. Supplier and catalog operations

- [x] Supplier profile registration and pending verification status.
- [x] Supplier workspace with profile status, own offers, offer creation, editing, pause and resume controls (management APIs/UI and ownership tests pass CI run #198).
- [x] Hide/disable supplier offer management controls unless the supplier profile is VERIFIED.
- [x] Admin supplier review queue with approve/reject actions.
- [x] Admin canonical product creation.
- [ ] Add supplier profile editing and document upload.
- [x] Add supplier offer edit, pause and resume APIs/UI with supplier ownership checks (backend authorization tests pass CI run #198).
- [ ] Add offer expiry and stock update policies/workflows.
- [ ] Define India-specific supplier verification: legal name, GSTIN where applicable, address, bank/payment details and document review.
- [ ] Define canonical product attributes per launch category (cement grade/brand/pack size; steel grade/diameter/brand, etc.).
- [ ] Add admin product editing, category and attribute management.
- [ ] Add duplicate product matching and offer-to-product mapping review.
- [ ] Add product image upload/storage (S3 planned), validation and optimization.
- [ ] Add catalog moderation and inactive/out-of-stock handling.

## 6. Frontend – Next.js

- [x] Responsive marketing, category, search/filter and product detail pages.
- [x] Customer account and quote workspace; first-release UI creates one product per request while backend API/schema support multi-item requests.
- [x] Supplier workspace and quote inbox/response workflow.
- [x] Admin supplier review and product creation workspace.
- [x] Server-side API proxies for authenticated requests.
- [ ] Verify new lint/type-check CI.
- [ ] Test responsive layouts on mobile, tablet and desktop.
- [ ] Verify catalog search/filter and product-to-quote prefill.
- [ ] Test customer quote submission/history/acceptance and supplier response journeys.
- [ ] Test admin and supplier access boundaries using separate accounts.
- [ ] Add loading, empty, validation, error and retry states where missing.
- [ ] Add SEO metadata, canonical URLs, sitemap, robots rules and structured data.
- [ ] Review accessibility and keyboard navigation.
- [ ] Add analytics only after consent/privacy review.

## 7. Orders, payments, tax and fulfillment

- [ ] Confirm MVP is quote-first; decide when direct checkout is introduced.
- [ ] Define order states, cancellation, partial fulfillment, returns and refunds.
- [ ] Define stock reservation and release rules.
- [ ] Integrate Razorpay in test mode only.
- [ ] Verify webhook signatures and idempotent processing; never trust browser redirects as payment confirmation.
- [ ] Define seller settlement, commission and marketplace fee model.
- [ ] Define delivery partner / own delivery / pickup and proof-of-delivery model.
- [ ] Obtain India-specific review of GST, HSN, tax invoices, e-invoicing, TCS/TDS and marketplace obligations before live commerce.
- [ ] Complete merchant onboarding and production payment approval before enabling live payments.

## 8. Hosting and operations

- [ ] Choose backend hosting based on runtime fit and actual monthly cost; do not assume App Runner/ECS is free.
- [ ] Confirm AWS Amplify frontend hosting cost and configuration.
- [ ] Define development, staging and production environments/secrets.
- [ ] Configure domain, DNS, TLS and production URLs.
- [ ] Configure least-privilege S3 storage if uploads are enabled.
- [ ] Add health checks, structured logs, metrics, error alerting and uptime monitoring.
- [ ] Define deployment automation and rollback strategy.
- [ ] Set AWS budget alerts before enabling paid resources.
- [ ] Complete backup/restore runbook.

## 9. Product and pilot launch

- [ ] Select first pilot city/district in India.
- [ ] Confirm initial categories and manageable SKU scope.
- [ ] Confirm supply mix: own inventory, distributor/wholesaler partners and third-party sellers.
- [ ] Define quote/pricing rules for homeowners, contractors, builders and resellers.
- [ ] Recruit pilot suppliers and validate real prices, MOQ, stock and delivery coverage.
- [ ] Define customer support, supplier disputes and escalation.
- [ ] Prepare terms, privacy, refund/cancellation policy and supplier agreement with qualified review.
- [ ] Run security, performance and usability testing with pilot users.
- [ ] Run a limited pilot and measure supplier coverage, quote response time, conversion, fulfillment and repeat usage.

## 10. Current local verification checklist

These are the only immediate blockers that require the user's local machine or credentials. Never paste secrets into chat.

- [ ] Copy `backend/.env.example` to `backend/.env`.
- [ ] Set `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `APP_JWT_SECRET` and `CORS_ALLOWED_ORIGINS` locally.
- [ ] Generate the JWT secret locally with `openssl rand -base64 64`.
- [ ] Load environment variables and run `mvn spring-boot:run` from `backend/`.
- [ ] Confirm `GET http://localhost:8080/actuator/health` returns healthy.
- [ ] Review startup logs for Flyway baseline at V2 and Hibernate validation.
- [ ] Copy root `.env.example` to `.env.local`; set `BUILDSUPPLY_API_URL=http://localhost:8080`.
- [ ] Run `npm install` and `npm run dev` from the repository root.
- [ ] Verify customer registration/login, quote request creation and history.
- [ ] Verify supplier onboarding, admin approval, supplier response and customer acceptance.
- [ ] Verify role isolation and expiry/error behavior with separate test accounts.

## Decisions still open

- Pilot city/district and first SKU/category scope.
- Backend hosting target and monthly budget.
- Supplier verification and document requirements.
- Delivery/fulfillment model.
- Marketplace revenue, commission and supplier settlement model.

## Working rules

- Keep secrets and real customer data out of Git and chat.
- Do not mark work complete until tested or independently verified.
- Do not apply further Neon schema changes without explicit approval.
- Do not enable live payments before signed webhook verification and merchant onboarding.
- Keep PR #1 draft and unmerged until the owner explicitly approves.
- Update this tracker as implementation and verification progress.
