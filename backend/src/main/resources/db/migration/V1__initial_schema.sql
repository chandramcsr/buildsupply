CREATE TABLE app_users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email VARCHAR(320) NOT NULL UNIQUE,
 password_hash VARCHAR(100) NOT NULL, full_name VARCHAR(160) NOT NULL,
 role VARCHAR(20) NOT NULL CHECK (role IN ('CUSTOMER','SUPPLIER','ADMIN')),
 enabled BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE suppliers (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL UNIQUE REFERENCES app_users(id),
 business_name VARCHAR(200) NOT NULL, gstin VARCHAR(15) UNIQUE, phone VARCHAR(20), city VARCHAR(100) NOT NULL, state VARCHAR(100) NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','VERIFIED','REJECTED','SUSPENDED')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE categories (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(100) NOT NULL UNIQUE, slug VARCHAR(120) NOT NULL UNIQUE,
 description VARCHAR(500), active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE products (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(200) NOT NULL, slug VARCHAR(220) NOT NULL UNIQUE,
 brand VARCHAR(100), description VARCHAR(2000), specification_json JSONB,
 category_id UUID NOT NULL REFERENCES categories(id), base_unit VARCHAR(30) NOT NULL, hsn_code VARCHAR(20), active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_products_category ON products(category_id); CREATE INDEX idx_products_active ON products(active);
CREATE TABLE supplier_offers (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), product_id UUID NOT NULL REFERENCES products(id), supplier_id UUID NOT NULL REFERENCES suppliers(id),
 unit_price_paise BIGINT NOT NULL CHECK(unit_price_paise >= 0), minimum_order_qty NUMERIC(12,3) NOT NULL CHECK(minimum_order_qty > 0),
 available_qty NUMERIC(14,3) NOT NULL DEFAULT 0 CHECK(available_qty >= 0), unit VARCHAR(30) NOT NULL,
 service_pincodes VARCHAR(1000), lead_time_days INTEGER CHECK(lead_time_days IS NULL OR lead_time_days >= 0), active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_offers_product ON supplier_offers(product_id) WHERE active=TRUE;
CREATE INDEX idx_offers_supplier ON supplier_offers(supplier_id);
CREATE INDEX idx_offers_price ON supplier_offers(product_id,unit_price_paise) WHERE active=TRUE;
INSERT INTO categories(name,slug,description) VALUES
 ('Cement & Concrete','cement-concrete','Cement, ready-mix concrete and related materials'),
 ('Steel & TMT','steel-tmt','TMT bars, structural steel and reinforcement'),
 ('Bricks & Blocks','bricks-blocks','Clay bricks, AAC blocks and concrete blocks'),
 ('Sand & Aggregates','sand-aggregates','Construction sand, gravel and aggregates'),
 ('Plumbing','plumbing','Pipes, fittings, valves and plumbing supplies'),
 ('Electrical','electrical','Wires, cables, switches and electrical supplies'),
 ('Tiles & Flooring','tiles-flooring','Floor tiles, wall tiles and flooring'),
 ('Paints & Waterproofing','paints-waterproofing','Paints, coatings and waterproofing products');

CREATE TABLE contact_messages (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(160) NOT NULL, email VARCHAR(320) NOT NULL, phone VARCHAR(20), subject VARCHAR(180), message VARCHAR(5000) NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
