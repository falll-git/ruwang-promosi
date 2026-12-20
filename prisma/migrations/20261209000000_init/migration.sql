-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "CityKind" AS ENUM ('CITY', 'REGENCY');

-- CreateEnum
CREATE TYPE "AccountRole" AS ENUM ('MEMBER', 'ADMIN');

-- CreateEnum
CREATE TYPE "PromotionStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'PAUSED');

-- CreateEnum
CREATE TYPE "PromotionCategory" AS ENUM ('FOOD', 'COFFEE', 'DRINK', 'DESSERT');

-- CreateEnum
CREATE TYPE "PromotionKind" AS ENUM ('PERCENT_OFF', 'AMOUNT_OFF', 'BUY_GET', 'BUNDLE_PRICE');

-- CreateTable
CREATE TABLE "provinces" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "provinces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cities" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "province_id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "CityKind" NOT NULL,
    "time_zone" TEXT NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "regions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "regions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "region_cities" (
    "region_id" UUID NOT NULL,
    "city_id" UUID NOT NULL,

    CONSTRAINT "region_cities_pkey" PRIMARY KEY ("region_id","city_id")
);

-- CreateTable
CREATE TABLE "accounts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "display_name" TEXT,
    "role" "AccountRole" NOT NULL DEFAULT 'MEMBER',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "merchants" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "merchants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "branches" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "merchant_id" UUID NOT NULL,
    "city_id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "branches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "merchant_id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "product_name" TEXT NOT NULL,
    "category" "PromotionCategory" NOT NULL,
    "kind" "PromotionKind" NOT NULL,
    "status" "PromotionStatus" NOT NULL DEFAULT 'DRAFT',
    "percent_off" INTEGER,
    "amount_rupiah" INTEGER,
    "buy_quantity" INTEGER,
    "free_quantity" INTEGER,
    "minimum_spend_rupiah" INTEGER,
    "image_url" TEXT,
    "terms" TEXT,
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "ends_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "promotions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotion_branches" (
    "merchant_id" UUID NOT NULL,
    "promotion_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,

    CONSTRAINT "promotion_branches_pkey" PRIMARY KEY ("promotion_id","branch_id")
);

-- CreateTable
CREATE TABLE "promotion_usage_windows" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "promotion_id" UUID NOT NULL,
    "weekday" INTEGER NOT NULL,
    "starts_minute" INTEGER NOT NULL,
    "ends_minute" INTEGER NOT NULL,

    CONSTRAINT "promotion_usage_windows_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "provinces_slug_key" ON "provinces"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "cities_slug_key" ON "cities"("slug");

-- CreateIndex
CREATE INDEX "cities_province_id_idx" ON "cities"("province_id");

-- CreateIndex
CREATE UNIQUE INDEX "regions_slug_key" ON "regions"("slug");

-- CreateIndex
CREATE INDEX "region_cities_city_id_idx" ON "region_cities"("city_id");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_email_key" ON "accounts"("email");

-- CreateIndex
CREATE UNIQUE INDEX "merchants_slug_key" ON "merchants"("slug");

-- CreateIndex
CREATE INDEX "branches_city_id_is_active_idx" ON "branches"("city_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "branches_merchant_id_id_key" ON "branches"("merchant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "branches_merchant_id_slug_key" ON "branches"("merchant_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "promotions_slug_key" ON "promotions"("slug");

-- CreateIndex
CREATE INDEX "promotions_status_starts_at_ends_at_idx" ON "promotions"("status", "starts_at", "ends_at");

-- CreateIndex
CREATE UNIQUE INDEX "promotions_merchant_id_id_key" ON "promotions"("merchant_id", "id");

-- CreateIndex
CREATE INDEX "promotion_branches_merchant_id_branch_id_idx" ON "promotion_branches"("merchant_id", "branch_id");

-- CreateIndex
CREATE UNIQUE INDEX "promotion_usage_windows_unique_window_key" ON "promotion_usage_windows"("promotion_id", "weekday", "starts_minute", "ends_minute");

-- AddForeignKey
ALTER TABLE "cities" ADD CONSTRAINT "cities_province_id_fkey" FOREIGN KEY ("province_id") REFERENCES "provinces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "region_cities" ADD CONSTRAINT "region_cities_region_id_fkey" FOREIGN KEY ("region_id") REFERENCES "regions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "region_cities" ADD CONSTRAINT "region_cities_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branches" ADD CONSTRAINT "branches_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branches" ADD CONSTRAINT "branches_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_branches" ADD CONSTRAINT "promotion_branches_merchant_id_promotion_id_fkey" FOREIGN KEY ("merchant_id", "promotion_id") REFERENCES "promotions"("merchant_id", "id") ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "promotion_branches" ADD CONSTRAINT "promotion_branches_merchant_id_branch_id_fkey" FOREIGN KEY ("merchant_id", "branch_id") REFERENCES "branches"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "promotion_usage_windows" ADD CONSTRAINT "promotion_usage_windows_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "promotions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Check valid offer amounts and time ranges.
ALTER TABLE "promotions"
  ADD CONSTRAINT "promotions_valid_period_check"
    CHECK ("starts_at" < "ends_at"),
  ADD CONSTRAINT "promotions_offer_values_check"
    CHECK (
      ("percent_off" IS NULL OR "percent_off" BETWEEN 1 AND 100)
      AND ("amount_rupiah" IS NULL OR "amount_rupiah" > 0)
      AND ("buy_quantity" IS NULL OR "buy_quantity" > 0)
      AND ("free_quantity" IS NULL OR "free_quantity" > 0)
      AND ("minimum_spend_rupiah" IS NULL OR "minimum_spend_rupiah" >= 0)
    ),
  ADD CONSTRAINT "promotions_published_offer_check"
    CHECK (
      "status" = 'DRAFT'
      OR CASE "kind"
        WHEN 'PERCENT_OFF' THEN "percent_off" IS NOT NULL
        WHEN 'AMOUNT_OFF' THEN "amount_rupiah" IS NOT NULL
        WHEN 'BUY_GET' THEN "buy_quantity" IS NOT NULL AND "free_quantity" IS NOT NULL
        WHEN 'BUNDLE_PRICE' THEN "amount_rupiah" IS NOT NULL
        ELSE FALSE
      END
    );

ALTER TABLE "promotion_usage_windows"
  ADD CONSTRAINT "promotion_usage_windows_local_time_check"
    CHECK (
      "weekday" BETWEEN 1 AND 7
      AND "starts_minute" >= 0
      AND "starts_minute" < "ends_minute"
      AND "ends_minute" <= 1440
    );
