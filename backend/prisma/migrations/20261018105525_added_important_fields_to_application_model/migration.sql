-- AlterTable
ALTER TABLE "application" ADD COLUMN "country" TEXT DEFAULT 'Bangladesh';
ALTER TABLE "application" ADD COLUMN "dateOfBirth" DATETIME;
ALTER TABLE "application" ADD COLUMN "fatherName" TEXT;
ALTER TABLE "application" ADD COLUMN "motherName" TEXT;
ALTER TABLE "application" ADD COLUMN "nameBn" TEXT;
ALTER TABLE "application" ADD COLUMN "nameEn" TEXT;
ALTER TABLE "application" ADD COLUMN "permanentDistrict" TEXT;
ALTER TABLE "application" ADD COLUMN "permanentHouse" TEXT;
ALTER TABLE "application" ADD COLUMN "permanentPostOffice" TEXT;
ALTER TABLE "application" ADD COLUMN "permanentRoad" TEXT;
ALTER TABLE "application" ADD COLUMN "photo" TEXT;
ALTER TABLE "application" ADD COLUMN "presentDistrict" TEXT;
ALTER TABLE "application" ADD COLUMN "presentHouse" TEXT;
ALTER TABLE "application" ADD COLUMN "presentPostOffice" TEXT;
ALTER TABLE "application" ADD COLUMN "presentRoad" TEXT;
