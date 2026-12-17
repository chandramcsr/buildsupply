# BuildSupply MVP

India-first construction materials wholesale marketplace. Working brand name: **BuildSupply**.

## Architecture
- Frontend: Next.js App Router + TypeScript + Tailwind CSS.
- Frontend hosting target: AWS Amplify Hosting.
- Backend: Java 21 + Spring Boot 3 modular monolith (`backend/`).
- Database: Neon PostgreSQL.
- ORM and migrations: Spring Data JPA + Flyway.
- Authentication: Spring Security + BCrypt password hashing + JWT held in an HttpOnly frontend cookie.
- Payments: Razorpay planned; use test mode until merchant onboarding and signed webhook implementation are complete.
- Product images: Amazon S3 planned.

## Run the backend
See [`backend/README.md`](backend/README.md). Requires Java 21 and Maven 3.9+. Configure the Neon pooled JDBC connection and secrets in your shell or backend `.env` (export variables before running Spring Boot). Flyway creates the schema automatically on first startup.

## Run the frontend
1. Install Node.js 20+ and run `npm install` in this directory.
2. Copy `.env.example` to `.env.local`.
3. Set `BUILDSUPPLY_API_URL` to the running Spring Boot API URL (local default: `http://localhost:8080`).
4. Run `npm run dev` and open `http://localhost:3000`.

The Next.js server routes proxy catalog, contact and authentication requests to Spring Boot. The browser never receives the backend JWT; it is stored in an HttpOnly cookie by the Next.js server.

## Current implementation
- Responsive marketing and catalog pages.
- Catalog reads products and supplier offers from the Spring Boot API.
- Contact form persists inquiries through the API to Neon.
- Customer/supplier registration and login backed by Spring Security and JWT.
- Supplier profile registration with PENDING verification status.
- Supplier offer publishing is restricted to VERIFIED suppliers.
- Admin-only product master creation and supplier verification endpoints.
- Flyway schema for users, suppliers, categories, products, supplier offers and contact inquiries.

## Important before public commerce
This is an MVP implementation increment, not a production launch approval. Before accepting real orders/payments, add email verification, password reset, rate limiting, admin bootstrap and access review, supplier document/GSTIN verification, inventory reservation, order and refund workflows, Razorpay signature/webhook verification, audit logs, monitoring, backups and India-specific GST/HSN/invoicing review. Keep all secrets out of source control and frontend variables.
