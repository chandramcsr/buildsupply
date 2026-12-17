# BuildSupply architecture

## High-level design
- Next.js frontend hosted on AWS Amplify.
- Java 21 / Spring Boot 3 backend as a modular monolith.
- Neon PostgreSQL as the only application database.
- Spring Data JPA for persistence; Flyway owns schema migrations (`backend/src/main/resources/db/migration`). Hibernate schema auto-update is disabled (`ddl-auto: validate`).
- Spring Security stateless JWT authentication. Passwords are BCrypt-hashed. The frontend exchanges credentials through Next.js server routes and stores the token in an HttpOnly cookie.
- Razorpay integration is a later module; never trust browser payment callbacks.

## Backend modules
- `auth`: users, registration, login, roles and JWT.
- `supplier`: supplier profile, verification lifecycle and admin review.
- `product`: categories, canonical product master, supplier offers and public catalog.
- `common`: shared base entity, contact inquiry persistence.

## Core domain rules
- A product is a canonical catalog item, independent of the supplier.
- A supplier offer is a seller-specific commercial offer for that product, including price in integer paise, MOQ, available quantity, unit, service pincodes and lead time.
- Supplier accounts start in `PENDING`. Only an administrator can verify them. Only `VERIFIED` suppliers can publish offers.
- Customers and suppliers can self-register; ADMIN cannot self-register.
- Admin product creation is restricted to ADMIN.
- Money is stored as integer paise. Quantities use PostgreSQL NUMERIC.

## Current API
- `GET /actuator/health`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/categories`
- `GET /api/v1/products`
- `GET /api/v1/products/{slug}`
- `POST /api/v1/contact`
- `POST /api/v1/suppliers/register` (SUPPLIER)
- `GET /api/v1/suppliers/me` (SUPPLIER)
- `POST /api/v1/suppliers/offers` (VERIFIED SUPPLIER)
- `GET /api/v1/admin/suppliers` (ADMIN)
- `PATCH /api/v1/admin/suppliers/{id}/status` (ADMIN)
- `POST /api/v1/admin/products` (ADMIN)

## Neon connection
Use the Neon pooled hostname for application connections. Configure `DATABASE_URL` as a JDBC URL (`jdbc:postgresql://...-pooler.../dbname?sslmode=require`) and provide `DATABASE_USERNAME` and `DATABASE_PASSWORD` separately. Do not put secrets in the frontend `.env.local`, `NEXT_PUBLIC_*` variables or Git.

## AWS deployment direction
- Frontend: AWS Amplify Hosting.
- Backend: containerized Spring Boot initially; choose AWS App Runner/ECS or a Lambda adapter after testing cold-start, connection-pooling and cost characteristics. Do not deploy a continuously running compute service under the assumption it is free.
- Database remains Neon; AWS RDS is not required for the MVP.
- S3 for catalog imagery and supplier documents when upload workflows are added.
