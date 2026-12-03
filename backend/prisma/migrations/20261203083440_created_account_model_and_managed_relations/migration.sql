/*
  Warnings:

  - Added the required column `accountId` to the `nominee` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "account" (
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
    "stepsCompleted" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT NOT NULL,
    "nomineeId" INTEGER,
    CONSTRAINT "account_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branch" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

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
    "contactNumberVerified" BOOLEAN DEFAULT false,
    "nidPresentAddress" TEXT,
    "nidPermanentAddress" TEXT,
    "nidCountry" TEXT DEFAULT 'Bangladesh',
    "frontNidImage" TEXT,
    "frontNidImagePublicId" TEXT,
    "backNidImage" TEXT,
    "backNidImagePublicId" TEXT,
    "ocrText" TEXT,
    "mockApiResponse" TEXT,
    "maritalStatus" TEXT,
    "spouseName" TEXT,
    "gender" TEXT,
    "religion" TEXT,
    "email" TEXT,
    "profession" TEXT,
    "professionType" TEXT,
    "organizationName" TEXT,
    "sourceOfFund" TEXT,
    "monthlyIncome" DECIMAL,
    "nationality" TEXT,
    "residentialStatus" TEXT,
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
    "services" JSONB,
    "debitCardName" TEXT,
    "usaCitizen" BOOLEAN,
    "beenInPublicFunctions" BOOLEAN,
    "beenHighOfficial" BOOLEAN,
    "relativeInPublicFunctions" BOOLEAN,
    "relativeHighOfficial" BOOLEAN,
    "signatureImage" TEXT,
    "signatureImagePublicId" TEXT,
    "termsAccepted" BOOLEAN NOT NULL DEFAULT false,
    "stepsCompleted" INTEGER NOT NULL DEFAULT 0,
    "parentId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT,
    CONSTRAINT "application_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "application_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "account" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_application" ("accountType", "backNidImage", "backNidImagePublicId", "beenHighOfficial", "beenInPublicFunctions", "branchId", "contactNumber", "contactNumberVerified", "createdAt", "currency", "dateOfBirth", "debitCardName", "email", "fatherName", "frontNidImage", "frontNidImagePublicId", "gender", "id", "mailingAddress", "maritalStatus", "mockApiResponse", "monthlyIncome", "motherName", "nameBn", "nameEn", "nationalId", "nationality", "nidCountry", "nidPermanentAddress", "nidPresentAddress", "ocrText", "organizationName", "ownershipType", "parentId", "permanentAddress", "permanentCountry", "permanentDistrict", "permanentDivision", "permanentPostOffice", "permanentPostalCode", "permanentSubDistrict", "photo", "presentAddress", "presentCountry", "presentDistrict", "presentDivision", "presentPostOffice", "presentPostalCode", "presentSubDistrict", "product", "profession", "professionType", "relativeHighOfficial", "relativeInPublicFunctions", "religion", "residentialStatus", "services", "signatureImage", "signatureImagePublicId", "sourceOfFund", "spouseName", "stepsCompleted", "termsAccepted", "transactionPlan", "updatedAt", "usaCitizen") SELECT "accountType", "backNidImage", "backNidImagePublicId", "beenHighOfficial", "beenInPublicFunctions", "branchId", "contactNumber", "contactNumberVerified", "createdAt", "currency", "dateOfBirth", "debitCardName", "email", "fatherName", "frontNidImage", "frontNidImagePublicId", "gender", "id", "mailingAddress", "maritalStatus", "mockApiResponse", "monthlyIncome", "motherName", "nameBn", "nameEn", "nationalId", "nationality", "nidCountry", "nidPermanentAddress", "nidPresentAddress", "ocrText", "organizationName", "ownershipType", "parentId", "permanentAddress", "permanentCountry", "permanentDistrict", "permanentDivision", "permanentPostOffice", "permanentPostalCode", "permanentSubDistrict", "photo", "presentAddress", "presentCountry", "presentDistrict", "presentDivision", "presentPostOffice", "presentPostalCode", "presentSubDistrict", "product", "profession", "professionType", "relativeHighOfficial", "relativeInPublicFunctions", "religion", "residentialStatus", "services", "signatureImage", "signatureImagePublicId", "sourceOfFund", "spouseName", "stepsCompleted", "termsAccepted", "transactionPlan", "updatedAt", "usaCitizen" FROM "application";
DROP TABLE "application";
ALTER TABLE "new_application" RENAME TO "application";
CREATE UNIQUE INDEX "application_parentId_key" ON "application"("parentId");
CREATE INDEX "application_nationalId_idx" ON "application"("nationalId");
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");
CREATE TABLE "new_nominee" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "dateOfBirth" TEXT NOT NULL,
    "relation" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "nidNumber" TEXT NOT NULL,
    "nomineeImage" TEXT NOT NULL,
    "nomineeImagePublicId" TEXT NOT NULL,
    "frontNidImage" TEXT NOT NULL,
    "frontNidImagePublicId" TEXT NOT NULL,
    "backNidImage" TEXT NOT NULL,
    "backNidImagePublicId" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "division" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "postOffice" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "nominee_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "nominee_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "account" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_nominee" ("applicationId", "area", "backNidImage", "backNidImagePublicId", "country", "createdAt", "dateOfBirth", "district", "division", "documentType", "frontNidImage", "frontNidImagePublicId", "id", "name", "nidNumber", "nomineeImage", "nomineeImagePublicId", "postOffice", "postalCode", "relation", "updatedAt") SELECT "applicationId", "area", "backNidImage", "backNidImagePublicId", "country", "createdAt", "dateOfBirth", "district", "division", "documentType", "frontNidImage", "frontNidImagePublicId", "id", "name", "nidNumber", "nomineeImage", "nomineeImagePublicId", "postOffice", "postalCode", "relation", "updatedAt" FROM "nominee";
DROP TABLE "nominee";
ALTER TABLE "new_nominee" RENAME TO "nominee";
CREATE UNIQUE INDEX "nominee_applicationId_key" ON "nominee"("applicationId");
CREATE UNIQUE INDEX "nominee_accountId_key" ON "nominee"("accountId");
CREATE INDEX "nominee_applicationId_idx" ON "nominee"("applicationId");
CREATE INDEX "nominee_createdAt_idx" ON "nominee"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "account_nationalId_idx" ON "account"("nationalId");

-- CreateIndex
CREATE INDEX "account_createdAt_idx" ON "account"("createdAt");
