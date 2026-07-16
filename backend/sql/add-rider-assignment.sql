ALTER TABLE "order"
ADD COLUMN IF NOT EXISTS "riderId" integer;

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
END $$;

CREATE INDEX IF NOT EXISTS "IDX_order_rider" ON "order" ("riderId");
