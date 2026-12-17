CREATE TABLE quote_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES app_users(id),
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN'
        CHECK (status IN ('OPEN','QUOTED','ACCEPTED','CLOSED','CANCELLED')),
    delivery_city VARCHAR(100),
    delivery_state VARCHAR(100),
    delivery_pincode VARCHAR(10),
    delivery_notes VARCHAR(1000),
    customer_notes VARCHAR(2000),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_quote_requests_customer_created
    ON quote_requests(customer_id, created_at DESC);
CREATE INDEX idx_quote_requests_open_created
    ON quote_requests(created_at DESC) WHERE status IN ('OPEN','QUOTED');

CREATE TABLE quote_request_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_request_id UUID NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    requested_quantity NUMERIC(14,3) NOT NULL CHECK (requested_quantity > 0),
    unit VARCHAR(30) NOT NULL,
    item_notes VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_quote_request_items_request ON quote_request_items(quote_request_id);

CREATE TABLE supplier_quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_request_id UUID NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    status VARCHAR(24) NOT NULL DEFAULT 'SUBMITTED'
        CHECK (status IN ('SUBMITTED','ACCEPTED','REJECTED','WITHDRAWN','EXPIRED')),
    supplier_notes VARCHAR(2000),
    valid_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_supplier_quote_request_supplier UNIQUE (quote_request_id, supplier_id)
);
CREATE INDEX idx_supplier_quotes_request ON supplier_quotes(quote_request_id);
CREATE INDEX idx_supplier_quotes_supplier_created ON supplier_quotes(supplier_id, created_at DESC);

CREATE TABLE supplier_quote_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_quote_id UUID NOT NULL REFERENCES supplier_quotes(id) ON DELETE CASCADE,
    quote_request_item_id UUID NOT NULL REFERENCES quote_request_items(id),
    unit_price_paise BIGINT NOT NULL CHECK (unit_price_paise >= 0),
    offered_quantity NUMERIC(14,3) NOT NULL CHECK (offered_quantity > 0),
    lead_time_days INTEGER CHECK (lead_time_days IS NULL OR lead_time_days >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_supplier_quote_item UNIQUE (supplier_quote_id, quote_request_item_id)
);
CREATE INDEX idx_supplier_quote_items_quote ON supplier_quote_items(supplier_quote_id);
