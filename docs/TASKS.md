# BuildSupply – Project Task Tracker

Last updated: 2026-12-18 (quote lifecycle CI green; V2 migration applied and verified on Neon production database)

This is the central working backlog for BuildSupply. Use this file as the source of truth across work sessions. Update checkboxes and status whenever work is completed. A checked item means it has been implemented and verified, not merely drafted.

## Status snapshot

- [x] Initial MVP code committed to `main` (69 files; commit `d4e6b66`).
- [x] CI workflow added on `chore/ci-build-validation` (commit `d43b09d`).
- [x] Draft PR #1 opened: https://github.com/chandramcsr/buildsupply/pull/1
- [x] CI workflow execution verified on latest quote lifecycle code: frontend production build and backend Maven verification both passed on commit `df9e197` (run #132).
- [x] Existing Sanchay Neon project selected; isolated `buildsupply` database created and six application tables plus eight seed categories deployed and verified on its `production` branch. Flyway baseline configuration is committed; application connectivity and Hibernate validation remain unverified.
- [ ] MVP tested end-to-end. Local Neon/Spring Boot verification is intentionally deferred until the frontend flows are ready for integrated testing.
- [ ] Hosting/deployment selected, costed and completed.

## 1. Immediate engineering / CI

- [x] Confirm GitHub Actions workflow is enabled and PR event is eligible.
- [x] Trigger CI for PR #1 and verify frontend and backend jobs passed on an earlier application snapshot.\n- [ ] Verify frontend CI on the current supplier/admin/customer workspace implementation; backend Maven verification passed on commit `5efd821`.
- [ ] Fix frontend dependency, lint or Next.js production-build failures.
- [ ] Fix Maven compile, test or packaging failures.
- [ ] Add a committed frontend lockfile and switch CI to deterministic `npm ci` (after confirming package manager/version).
- [ ] Add automated backend unit/integration tests; current build verification alone is not sufficient.
- [ ] Add frontend lint/type-check steps to CI.
- [ ] Review CI permissions, triggers and dependency/action versions.
- [ ] Review PR #1 diff and checks; keep it draft until validated and explicitly approved for merge.

## 2. Neon PostgreSQL and persistence

- [x] Confirm the intended Neon project/database and create isolated `buildsupply` database within the existing Sanchay Neon project (shared project, separate database).
- [x] Apply initial BuildSupply schema to the isolated database and verify six tables: `app_users`, `suppliers`, `categories`, `products`, `supplier_offers`, `contact_messages`.
- [x] Verify eight initial catalog categories were inserted by the migration.
- [x] Configure Flyway baseline-on-migrate at version 2 to recognize the manually applied V1+V2 Neon schema; empty databases still execute V1 then V2.\n- [x] Validate V2 quote lifecycle DDL on a temporary Neon branch: four quote tables, indexes, foreign keys, uniqueness and check constraints verified; temporary branch deleted afterward.\n- [x] Apply approved V2 quote lifecycle migration to the Neon `buildsupply` production database and verify all four quote tables and their constraints in the parent branch.
- [ ] Configure pooled JDBC URL, username and password through local/deployment environment secrets.
- [ ] Verify backend can connect to Neon from local development.
- [ ] Verify Flyway baseline/history through the Spring Boot application.
- [ ] Verify Hibernate schema validation succeeds.
- [ ] Test CRUD and constraints for users, suppliers, categories, products, offers and contact inquiries.
- [ ] Add indexes and query/pagination review for catalog and supplier-offer lookups.
- [ ] Define backup/restore and migration rollback/recovery procedure.
- [ ] Confirm connection-pool sizing for the selected hosting runtime.

## 3. Backend – Java 21 / Spring Boot modular monolith

- [x] Draft V2 quote lifecycle migration for customer requests, requested items, supplier responses and response items; NOT applied to Neon.
- [ ] Verify new quote domain entities, repositories, service and API controllers in CI; enforce customer ownership and verified supplier role checks.
- [ ] Verify supplier-facing request DTO excludes customer notes/contact information and customer-only fields.
- [ ] Add quote lifecycle automated tests, including cross-customer and cross-supplier access denial, duplicate supplier response, invalid request-item references, and acceptance of another customer's quote denial.

- [ ] Build and run the API locally with documented environment variables.
- [ ] Verify all documented endpoints and response/error contracts.
- [ ] Add API pagination, filtering and sorting for product/catalog endpoints.
- [ ] Add product search by name, category, brand/specification and location as MVP scope requires.
- [ ] Add supplier offer fields and rules: MOQ, unit, price tiers, stock/availability, delivery area, lead time and validity.
- [ ] Validate money/quantity precision and integer-paise handling consistently.
- [ ] Verify quote lifecycle APIs, customer ownership, supplier ownership, verified-supplier gating and acceptance behavior with automated tests (V2 migration remains unapplied).
- [ ] Add inventory/stock reservation and concurrency protection before accepting orders.
- [ ] Add delivery/pickup options, serviceability and delivery-charge rules.
- [ ] Add idempotency for order/payment-related write operations.
- [ ] Add structured validation, consistent error responses and API versioning review.
- [ ] Add unit, repository, security and integration tests (including PostgreSQL-backed tests); quote lifecycle tests are required before V2 migration approval.
- [ ] Add OpenAPI/Swagger documentation.

## 4. Authentication, authorization and security

- [ ] Verify customer and supplier registration/login end-to-end through the Next.js proxy.
- [ ] Verify JWT cookie flags: HttpOnly, Secure in production, SameSite and appropriate expiry.
- [ ] Review CSRF protection and cookie-based write requests.
- [ ] Add email verification and resend flow.
- [ ] Add password reset/change flow with secure, expiring tokens.
- [ ] Add rate limiting and abuse protection for login, registration and public contact endpoints.
- [ ] Define token expiry, refresh/revocation and logout behavior.
- [ ] Review role checks and authorization on every supplier/admin endpoint.
- [ ] Create and verify the first admin through controlled bootstrap; remove bootstrap credentials after use.
- [ ] Add admin audit events for supplier verification and catalog changes.
- [ ] Review secrets handling, CORS, security headers, dependency vulnerabilities and logging of personal data.

## 5. Supplier onboarding and catalog operations

- [ ] Define supplier onboarding fields and required business documents.
- [ ] Define India-specific supplier verification: legal name, GSTIN where applicable, address, bank/payment details and document review.
- [ ] Build admin supplier review/approval/rejection workflow and UI (implemented on development branch; pending CI and role-based testing).
- [ ] Add supplier profile edit and document upload.
- [ ] Build supplier offer create/edit/pause/expire workflow (create and own-offer listing implemented; edit/pause/expire remain pending CI and testing).
- [ ] Prevent unverified suppliers from publishing or exposing active offers.
- [ ] Build admin product-master/category/attribute management (basic product creation form implemented; edit/category/attribute management remain pending CI and testing).
- [ ] Define canonical product attributes for each launch category (e.g. cement grade/brand/pack size; steel grade/diameter/brand).
- [ ] Define duplicate product matching and supplier-offer-to-product mapping.
- [ ] Add product image upload/storage (planned S3), validation and image optimization.
- [ ] Add catalog moderation and inactive/out-of-stock handling.

## 6. Frontend – Next.js / TypeScript

- [ ] Run local install, lint, type-check and production build.
- [ ] Verify responsive layouts on mobile, tablet and desktop.
- [ ] Test home, category, search, product detail and supplier offer views.
- [ ] Validate catalog search/category filters, product detail pages and product-to-quote prefill after CI and local frontend testing.
- [ ] Verify customer quote submission/history/acceptance UI and role-specific navigation (implemented on development branch; CI and end-to-end tests pending).
- [ ] Verify customer request-for-quote workflow and supplier response workflow (implemented on development branch; CI and end-to-end tests pending).
- [ ] Verify supplier quote inbox and response workflow (implemented on development branch; CI and ownership/security tests pending).
- [ ] Build admin dashboard for supplier review and product creation (implemented; order management, product editing and category management remain pending CI and role-based testing).
- [ ] Add loading, empty, validation, error and retry states.
- [ ] Add SEO metadata, canonical URLs, sitemap, robots rules and structured data where appropriate.
- [ ] Add analytics and consent/privacy review before enabling tracking.
- [ ] Verify accessibility, keyboard navigation and form labels.

## 7. Orders, payments, tax and fulfillment

- [ ] Decide whether MVP begins with quote requests, direct checkout, or both.
- [ ] Define order states, cancellation, partial fulfillment, returns and refunds.
- [ ] Define stock reservation and release rules for failed/expired orders.
- [ ] Integrate Razorpay in test mode only.
- [ ] Verify webhook signatures and make webhook processing idempotent.
- [ ] Reconcile payment status from trusted server-side events; never trust browser redirect alone.
- [ ] Define seller settlement/commission and marketplace fee model.
- [ ] Define delivery partner/own-delivery/pickup model and proof of delivery.
- [ ] Obtain India-specific review of GST, HSN classification, tax invoices, e-invoicing applicability, TCS/TDS and marketplace obligations before live transactions.
- [ ] Complete merchant onboarding and production payment approval before live payments.

## 8. Hosting, environments and operations

- [ ] Choose backend hosting (compare low-cost options; do not assume AWS App Runner/ECS is free).
- [ ] Confirm AWS Amplify hosting suitability and cost for the Next.js frontend.
- [ ] Create development, staging and production configuration/secrets.
- [ ] Configure domain, DNS, TLS and production frontend/backend URLs.
- [ ] Configure Neon production database and access controls.
- [ ] Configure S3 buckets and least-privilege access if product uploads are enabled.
- [ ] Set up health checks, structured logs, metrics and error alerting.
- [ ] Set up uptime monitoring and operational alerts.
- [ ] Define database backup, restore test and incident runbook.
- [ ] Configure deployment automation, rollback strategy and release checklist.
- [ ] Add budget alerts and review expected monthly spend before enabling paid AWS services.

## 9. Product, business and launch readiness

- [ ] Select the first pilot city/district in India.
- [ ] Confirm launch categories and narrow initial catalog to manageable SKUs.
- [ ] Decide initial supply mix: own inventory, distributor/wholesaler partners and third-party sellers.
- [ ] Define customer segments and pricing/quote rules for homeowners, contractors, builders and resellers.
- [ ] Recruit and onboard pilot suppliers; validate real prices, MOQ, stock and delivery coverage.
- [ ] Define customer support, supplier dispute and escalation process.
- [ ] Prepare terms of service, privacy policy, refund/cancellation policy and supplier agreement with qualified review.
- [ ] Conduct security, performance and usability testing with pilot users.
- [ ] Run a limited pilot before public launch; capture issues and supplier/customer feedback.
- [ ] Define launch success metrics (active verified suppliers, catalog coverage, quote response time, conversion, fulfillment and repeat usage).

## 10. Decisions still needed

- [ ] Pilot launch city/district.
- [ ] MVP transaction model: quote-first, checkout-first or hybrid.
- [ ] Initial category/SKU scope.
- [ ] Backend hosting target and monthly budget ceiling.
- [ ] Supplier onboarding and verification requirements.
- [ ] Delivery/fulfillment operating model.
- [ ] Marketplace revenue model and supplier settlement approach.

## Current implementation increment (2026-12-17)

- [ ] Supplier workspace: profile status, own-offer listing and verified-supplier offer creation implemented; pending frontend CI and end-to-end testing.
- [ ] Admin workspace: supplier approval/rejection and canonical product creation implemented; pending frontend CI and role-based testing.
- [ ] Customer account: authenticated profile endpoint and account page implemented; quote history remains pending because inquiries are not yet linked to customer accounts.
- [ ] Authentication: account profile endpoint now requires a valid authenticated role; customer, supplier and admin sign-in route to their respective workspaces.
- [ ] Added authenticated Next.js API proxies for supplier offers, admin supplier review/status changes, admin product creation and customer profile.

## Suggested execution order

1. Finish CI validation for the current frontend/backend changes.
2. Implement quote request and supplier response APIs against the drafted V2 schema, with customer/supplier ownership checks and tests; then add customer quote history and supplier inquiry management.
3. Add supplier offer edit/pause controls and admin product edit/category management.
4. Run local frontend journeys for customer, supplier and admin roles.
5. Configure Neon secrets locally, start Spring Boot and verify database connectivity.
6. Test the complete frontend → Next.js API routes → Spring Boot → Neon flow.
7. Finalize pilot scope, hosting cost and staging rollout.

## Working rules

- Keep secrets, credentials and real customer data out of Git.
- Do not enable live payments until merchant onboarding and signed webhook verification are complete.
- Do not mark a task complete until it has been tested or independently verified.
- Keep pull requests small; do not merge PRs without explicit owner approval.
- Update this tracker when scope changes, tasks are completed or new blockers appear.
\n\n## Current implementation increment (2026-12-18)\n\n- [x] Quote lifecycle backend and customer/supplier frontend workflows pass CI (run #132, commit `df9e197`).\n- [x] Harden supplier response lifecycle: multiple suppliers may respond while request is OPEN/QUOTED; request row locking serializes acceptance; expired responses are rejected.\n- [x] Align supplier quote notes display with backend response DTO.\n- [x] Validate V2 migration on a temporary Neon branch and clean up the branch; production database remains unchanged.\n- [x] Apply V2 to the production `buildsupply` database with explicit approval; verify all ten application tables, including four quote tables, and quote constraints.\n- [ ] Configure local Neon credentials and verify Spring Boot startup, Flyway baseline/history and Hibernate validation.\n- [ ] Run end-to-end customer request → supplier response → customer acceptance against PostgreSQL.\n\n\n## Neon migration completion (2026-12-18)\n\n- [x] V2 quote lifecycle migration applied to `buildsupply` on the Sanchay Neon `production` branch after explicit approval.\n- [x] Read-only verification confirms all four new quote tables exist with expected columns, foreign keys, uniqueness and check constraints; original six tables remain present.\n- [ ] Start Spring Boot against the database and confirm Flyway baselines the existing schema at V2, records history and Hibernate `ddl-auto:validate` succeeds.\n- [ ] Complete end-to-end customer request → supplier response → customer acceptance testing.\n