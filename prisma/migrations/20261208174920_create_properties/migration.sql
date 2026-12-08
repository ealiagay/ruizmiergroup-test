-- CreateEnum
CREATE TYPE "PropertyStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'RETURNED', 'APPROVED');

-- CreateTable
CREATE TABLE "Category" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Property" (
    "id" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "description" TEXT NOT NULL,
    "city" VARCHAR(80) NOT NULL,
    "zone" VARCHAR(100) NOT NULL,
    "status" "PropertyStatus" NOT NULL DEFAULT 'DRAFT',
    "imageUrl" TEXT,
    "imagePublicId" TEXT,
    "priceUsd" DECIMAL(14,2) NOT NULL,
    "priceBob" DECIMAL(18,2) NOT NULL,
    "exchangeRate" DECIMAL(12,6) NOT NULL,
    "exchangeRateDate" DATE NOT NULL,
    "agentId" UUID NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "reviewNotes" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Property_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_code_key" ON "Category"("code");

-- CreateIndex
CREATE INDEX "Property_agentId_updatedAt_idx" ON "Property"("agentId", "updatedAt");

-- CreateIndex
CREATE INDEX "Property_status_publishedAt_idx" ON "Property"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "Property_categoryId_idx" ON "Property"("categoryId");

-- AddForeignKey
ALTER TABLE "Property" ADD CONSTRAINT "Property_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Property" ADD CONSTRAINT "Property_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Initial categories
INSERT INTO "Category" ("code", "name") VALUES
  ('HOUSE', 'Casa'),
  ('APARTMENT', 'Departamento'),
  ('LAND', 'Terreno');
