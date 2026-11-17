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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT,
    CONSTRAINT "application_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "application_nationalId_fkey" FOREIGN KEY ("nationalId") REFERENCES "nidRecord" ("nationalId") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_application" ("accountType", "backNidImage", "backNidImagePublicId", "branchId", "contactNumber", "createdAt", "currency", "dateOfBirth", "email", "fatherName", "frontNidImage", "frontNidImagePublicId", "gender", "id", "mailingAddress", "maritalStatus", "mockApiResponse", "monthlyIncome", "motherName", "nameBn", "nameEn", "nationalId", "nationality", "nidCountry", "nidPermanentAddress", "nidPresentAddress", "ocrText", "organizationName", "ownershipType", "permanentAddress", "permanentCountry", "permanentDistrict", "permanentDivision", "permanentPostOffice", "permanentPostalCode", "permanentSubDistrict", "photo", "presentAddress", "presentCountry", "presentDistrict", "presentDivision", "presentPostOffice", "presentPostalCode", "presentSubDistrict", "product", "profession", "professionType", "religion", "residentialStatus", "sourceOfFund", "spouseName", "transactionPlan", "updatedAt") SELECT "accountType", "backNidImage", "backNidImagePublicId", "branchId", "contactNumber", "createdAt", "currency", "dateOfBirth", "email", "fatherName", "frontNidImage", "frontNidImagePublicId", "gender", "id", "mailingAddress", "maritalStatus", "mockApiResponse", "monthlyIncome", "motherName", "nameBn", "nameEn", "nationalId", "nationality", "nidCountry", "nidPermanentAddress", "nidPresentAddress", "ocrText", "organizationName", "ownershipType", "permanentAddress", "permanentCountry", "permanentDistrict", "permanentDivision", "permanentPostOffice", "permanentPostalCode", "permanentSubDistrict", "photo", "presentAddress", "presentCountry", "presentDistrict", "presentDivision", "presentPostOffice", "presentPostalCode", "presentSubDistrict", "product", "profession", "professionType", "religion", "residentialStatus", "sourceOfFund", "spouseName", "transactionPlan", "updatedAt" FROM "application";
DROP TABLE "application";
ALTER TABLE "new_application" RENAME TO "application";
CREATE UNIQUE INDEX "application_contactNumber_key" ON "application"("contactNumber");
CREATE INDEX "application_nationalId_idx" ON "application"("nationalId");
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
