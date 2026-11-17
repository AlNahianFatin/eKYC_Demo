/*
  Warnings:

  - Added the required column `email` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `gender` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `maritalStatus` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `monthlyIncome` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nationality` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationName` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `profession` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `professionType` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `religion` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `residentialStatus` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sourceOfFund` to the `application` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_application" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nameEn" TEXT,
    "nameBn" TEXT,
    "dateOfBirth" DATETIME,
    "fatherName" TEXT,
    "motherName" TEXT,
    "photo" TEXT,
    "contactNumber" TEXT NOT NULL,
    "nidPresentAddress" TEXT,
    "nidPermanentAddress" TEXT,
    "nidCountry" TEXT DEFAULT 'Bangladesh',
    "frontNidImage" TEXT,
    "frontNidImagePublicId" TEXT,
    "backNidImage" TEXT,
    "backNidImagePublicId" TEXT,
    "ocrText" TEXT,
    "mockApiResponse" TEXT,
    "maritalStatus" TEXT NOT NULL,
    "spouseName" TEXT,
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
    "accountType" TEXT,
    "transactionPlan" TEXT,
    "ownershipType" TEXT,
    "branchId" INTEGER,
    "currency" TEXT DEFAULT 'BDT',
    "product" TEXT,
    "presentAddress" TEXT,
    "presentCountry" TEXT,
    "presentDivision" TEXT,
    "presentDistrict" TEXT,
    "presentSubDistrict" TEXT,
    "presentPostOffice" TEXT,
    "presentPostalCode" INTEGER,
    "permanentAddress" TEXT,
    "permanentCountry" TEXT,
    "permanentDivision" TEXT,
    "permanentDistrict" TEXT,
    "permanentSubDistrict" TEXT,
    "permanentPostOffice" TEXT,
    "permanentPostalCode" INTEGER,
    "mailingAddress" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT,
    CONSTRAINT "application_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "application_nationalId_fkey" FOREIGN KEY ("nationalId") REFERENCES "nidRecord" ("nationalId") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_application" ("accountType", "backNidImage", "backNidImagePublicId", "branchId", "contactNumber", "createdAt", "currency", "dateOfBirth", "fatherName", "frontNidImage", "frontNidImagePublicId", "id", "mailingAddress", "mockApiResponse", "motherName", "nameBn", "nameEn", "nationalId", "nidCountry", "nidPermanentAddress", "nidPresentAddress", "ocrText", "ownershipType", "permanentAddress", "permanentCountry", "permanentDistrict", "permanentDivision", "permanentPostOffice", "permanentPostalCode", "permanentSubDistrict", "photo", "presentAddress", "presentCountry", "presentDistrict", "presentDivision", "presentPostOffice", "presentPostalCode", "presentSubDistrict", "product", "transactionPlan", "updatedAt") SELECT "accountType", "backNidImage", "backNidImagePublicId", "branchId", "contactNumber", "createdAt", "currency", "dateOfBirth", "fatherName", "frontNidImage", "frontNidImagePublicId", "id", "mailingAddress", "mockApiResponse", "motherName", "nameBn", "nameEn", "nationalId", "nidCountry", "nidPermanentAddress", "nidPresentAddress", "ocrText", "ownershipType", "permanentAddress", "permanentCountry", "permanentDistrict", "permanentDivision", "permanentPostOffice", "permanentPostalCode", "permanentSubDistrict", "photo", "presentAddress", "presentCountry", "presentDistrict", "presentDivision", "presentPostOffice", "presentPostalCode", "presentSubDistrict", "product", "transactionPlan", "updatedAt" FROM "application";
DROP TABLE "application";
ALTER TABLE "new_application" RENAME TO "application";
CREATE UNIQUE INDEX "application_contactNumber_key" ON "application"("contactNumber");
CREATE INDEX "application_nationalId_idx" ON "application"("nationalId");
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
