ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "paymentMethod" varchar NOT NULL DEFAULT 'cash_on_delivery';

ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "paymentStatus" varchar NOT NULL DEFAULT 'Pending';

ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "paymentReference" varchar;
