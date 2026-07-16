ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "riderRating" integer NULL;

ALTER TABLE "order_item"
ADD COLUMN IF NOT EXISTS "productRating" integer NULL;

ALTER TABLE "product"
ADD COLUMN IF NOT EXISTS "managerId" integer NULL;

DO $$
BEGIN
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

-- Optional: assign old products to an existing manager account.
-- Replace 2 with the manager user's id before running.
-- UPDATE "product" SET "managerId" = 2 WHERE "managerId" IS NULL;
