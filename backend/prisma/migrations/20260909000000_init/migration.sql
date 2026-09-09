CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE "pharmacy" (
    "ph_id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "longitude" DECIMAL(65,30),
    "latitude" DECIMAL(65,30),
    "region" TEXT,
    "city" TEXT,
    "views" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pharmacy_pkey" PRIMARY KEY ("ph_id")
);

CREATE TABLE "pharmacy_standard_hours" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "ph_id" TEXT NOT NULL,
    "day_of_week" INTEGER NOT NULL,
    "morning_open" TIME(0),
    "morning_close" TIME(0),
    "evening_open" TIME(0),
    "evening_close" TIME(0),

    CONSTRAINT "pharmacy_standard_hours_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "pharmacy_standard_hours_ph_id_day_of_week_key" ON "pharmacy_standard_hours"("ph_id", "day_of_week");

ALTER TABLE "pharmacy_standard_hours"
ADD CONSTRAINT "pharmacy_standard_hours_ph_id_fkey"
FOREIGN KEY ("ph_id") REFERENCES "pharmacy"("ph_id") ON DELETE RESTRICT ON UPDATE CASCADE;