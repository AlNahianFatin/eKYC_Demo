-- AlterTable
ALTER TABLE "application" ADD COLUMN "beenHighOfficial" BOOLEAN;
ALTER TABLE "application" ADD COLUMN "beenInPublicFunctions" BOOLEAN;
ALTER TABLE "application" ADD COLUMN "debitCardName" TEXT;
ALTER TABLE "application" ADD COLUMN "relativeHighOfficial" BOOLEAN;
ALTER TABLE "application" ADD COLUMN "relativeInPublicFunctions" BOOLEAN;
ALTER TABLE "application" ADD COLUMN "services" JSONB;
ALTER TABLE "application" ADD COLUMN "usaCitizen" BOOLEAN;
