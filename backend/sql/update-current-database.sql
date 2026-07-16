-- Run this on your existing PostgreSQL database: ecommerce
-- This project uses one "user" table for customer, manager, rider, and admin accounts.
-- The account type is stored in "user"."role".

ALTER TABLE "user"
ADD COLUMN IF NOT EXISTS role varchar NOT NULL DEFAULT 'customer';

ALTER TABLE "user"
ADD COLUMN IF NOT EXISTS "isActive" boolean NOT NULL DEFAULT true;

ALTER TABLE "user"
ADD COLUMN IF NOT EXISTS "profileImage" varchar NULL;

ALTER TABLE "user"
DROP CONSTRAINT IF EXISTS "UQ_e12875dfb3b1d92d7d7c5377e22";

CREATE UNIQUE INDEX IF NOT EXISTS "IDX_user_email_role"
ON "user" (email, role);

ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "paymentMethod" varchar NOT NULL DEFAULT 'cash_on_delivery';

ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "paymentStatus" varchar NOT NULL DEFAULT 'Pending';

ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "paymentReference" varchar;

ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "riderId" integer;

ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "riderRating" integer NULL;

ALTER TABLE "order_item"
ADD COLUMN IF NOT EXISTS "productRating" integer NULL;

ALTER TABLE "product"
ADD COLUMN IF NOT EXISTS "managerId" integer NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'FK_order_rider'
  ) THEN
    ALTER TABLE "order"
    ADD CONSTRAINT "FK_order_rider"
    FOREIGN KEY ("riderId") REFERENCES "user"("id")
    ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'CHK_order_riderRating_1_5'
  ) THEN
    ALTER TABLE "order"
    ADD CONSTRAINT "CHK_order_riderRating_1_5"
    CHECK ("riderRating" IS NULL OR "riderRating" BETWEEN 1 AND 5);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'CHK_order_item_productRating_1_5'
  ) THEN
    ALTER TABLE "order_item"
    ADD CONSTRAINT "CHK_order_item_productRating_1_5"
    CHECK ("productRating" IS NULL OR "productRating" BETWEEN 1 AND 5);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'FK_product_manager'
  ) THEN
    ALTER TABLE "product"
    ADD CONSTRAINT "FK_product_manager"
    FOREIGN KEY ("managerId") REFERENCES "user"("id")
    ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "IDX_order_rider" ON "order" ("riderId");
CREATE INDEX IF NOT EXISTS "IDX_product_manager" ON "product" ("managerId");

-- Check role accounts after running:
-- SELECT id, name, email, role, "isActive" FROM "user" ORDER BY id;

-- Optional: assign old products to an existing shop manager.
-- First find a manager id:
-- SELECT id, name, email FROM "user" WHERE role = 'manager';
-- Then replace 2 with the correct manager id:
-- UPDATE "product" SET "managerId" = 2 WHERE "managerId" IS NULL;
