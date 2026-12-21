/*
  Warnings:

  - You are about to drop the column `stepsCompleted` on the `account` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nameEn" TEXT NOT NULL,
    "nameBn" TEXT NOT NULL,
    "dateOfBirth" DATETIME NOT NULL,
    "fatherName" TEXT NOT NULL,
    "motherName" TEXT NOT NULL,
    "photo" TEXT NOT NULL,
    "contactNumber" TEXT NOT NULL,
    "contactNumberVerified" BOOLEAN NOT NULL DEFAULT false,
    "nidPresentAddress" TEXT NOT NULL,
    "nidPermanentAddress" TEXT NOT NULL,
    "nidCountry" TEXT NOT NULL DEFAULT 'Bangladesh',
    "frontNidImage" TEXT NOT NULL,
    "frontNidImagePublicId" TEXT NOT NULL,
    "backNidImage" TEXT NOT NULL,
    "backNidImagePublicId" TEXT NOT NULL,
    "ocrText" TEXT NOT NULL,
    "mockApiResponse" TEXT NOT NULL,
    "maritalStatus" TEXT NOT NULL,
    "spouseName" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "religion" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "profession" TEXT NOT NULL,
    "professionType" TEXT NOT NULL,
    "organizationName" TEXT NOT NULL,
    "sourceOfFund" TEXT NOT NULL,
    "monthlyIncome" DECIMAL NOT NULL,
    "nationality" TEXT NOT NULL,
    "residentialStatus" TEXT NOT NULL,
    "accountType" TEXT NOT NULL,
    "transactionPlan" TEXT NOT NULL,
    "ownershipType" TEXT NOT NULL,
    "branchId" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'BDT',
    "product" TEXT NOT NULL,
    "presentAddress" TEXT NOT NULL,
    "presentCountry" TEXT NOT NULL,
    "presentDivision" TEXT NOT NULL,
    "presentDistrict" TEXT NOT NULL,
    "presentSubDistrict" TEXT NOT NULL,
    "presentPostOffice" TEXT NOT NULL,
    "presentPostalCode" INTEGER NOT NULL,
    "permanentAddress" TEXT NOT NULL,
    "permanentCountry" TEXT NOT NULL,
    "permanentDivision" TEXT NOT NULL,
    "permanentDistrict" TEXT NOT NULL,
    "permanentSubDistrict" TEXT NOT NULL,
    "permanentPostOffice" TEXT NOT NULL,
    "permanentPostalCode" INTEGER NOT NULL,
    "mailingAddress" TEXT NOT NULL,
    "services" JSONB NOT NULL,
    "debitCardName" TEXT NOT NULL,
    "usaCitizen" BOOLEAN NOT NULL,
    "beenInPublicFunctions" BOOLEAN NOT NULL,
    "beenHighOfficial" BOOLEAN NOT NULL,
    "relativeInPublicFunctions" BOOLEAN NOT NULL,
    "relativeHighOfficial" BOOLEAN NOT NULL,
    "signatureImage" TEXT NOT NULL,
    "signatureImagePublicId" TEXT NOT NULL,
    "termsAccepted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT NOT NULL,
    "nomineeId" INTEGER,
    CONSTRAINT "account_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branch" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_account" ("accountType", "backNidImage", "backNidImagePublicId", "beenHighOfficial", "beenInPublicFunctions", "branchId", "contactNumber", "contactNumberVerified", "createdAt", "currency", "dateOfBirth", "debitCardName", "email", "fatherName", "frontNidImage", "frontNidImagePublicId", "gender", "id", "mailingAddress", "maritalStatus", "mockApiResponse", "monthlyIncome", "motherName", "nameBn", "nameEn", "nationalId", "nationality", "nidCountry", "nidPermanentAddress", "nidPresentAddress", "nomineeId", "ocrText", "organizationName", "ownershipType", "permanentAddress", "permanentCountry", "permanentDistrict", "permanentDivision", "permanentPostOffice", "permanentPostalCode", "permanentSubDistrict", "photo", "presentAddress", "presentCountry", "presentDistrict", "presentDivision", "presentPostOffice", "presentPostalCode", "presentSubDistrict", "product", "profession", "professionType", "relativeHighOfficial", "relativeInPublicFunctions", "religion", "residentialStatus", "services", "signatureImage", "signatureImagePublicId", "sourceOfFund", "spouseName", "termsAccepted", "transactionPlan", "updatedAt", "usaCitizen") SELECT "accountType", "backNidImage", "backNidImagePublicId", "beenHighOfficial", "beenInPublicFunctions", "branchId", "contactNumber", "contactNumberVerified", "createdAt", "currency", "dateOfBirth", "debitCardName", "email", "fatherName", "frontNidImage", "frontNidImagePublicId", "gender", "id", "mailingAddress", "maritalStatus", "mockApiResponse", "monthlyIncome", "motherName", "nameBn", "nameEn", "nationalId", "nationality", "nidCountry", "nidPermanentAddress", "nidPresentAddress", "nomineeId", "ocrText", "organizationName", "ownershipType", "permanentAddress", "permanentCountry", "permanentDistrict", "permanentDivision", "permanentPostOffice", "permanentPostalCode", "permanentSubDistrict", "photo", "presentAddress", "presentCountry", "presentDistrict", "presentDivision", "presentPostOffice", "presentPostalCode", "presentSubDistrict", "product", "profession", "professionType", "relativeHighOfficial", "relativeInPublicFunctions", "religion", "residentialStatus", "services", "signatureImage", "signatureImagePublicId", "sourceOfFund", "spouseName", "termsAccepted", "transactionPlan", "updatedAt", "usaCitizen" FROM "account";
DROP TABLE "account";
ALTER TABLE "new_account" RENAME TO "account";
CREATE INDEX "account_nationalId_idx" ON "account"("nationalId");
CREATE INDEX "account_createdAt_idx" ON "account"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
