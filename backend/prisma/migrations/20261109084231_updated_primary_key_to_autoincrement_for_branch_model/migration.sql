/*
  Warnings:

  - You are about to alter the column `branchId` on the `application` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `branch` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `branch` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.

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
    "presentHouse" TEXT,
    "presentRoad" TEXT,
    "presentPostOffice" TEXT,
    "presentDistrict" TEXT,
    "permanentHouse" TEXT,
    "permanentRoad" TEXT,
    "permanentPostOffice" TEXT,
    "permanentDistrict" TEXT,
    "country" TEXT DEFAULT 'Bangladesh',
    "frontNidImage" TEXT,
    "frontNidImagePublicId" TEXT,
    "backNidImage" TEXT,
    "backNidImagePublicId" TEXT,
    "ocrText" TEXT,
    "mockApiResponse" TEXT,
    "accountType" TEXT,
    "transactionPlan" TEXT,
    "ownershipType" TEXT,
    "branchId" INTEGER,
    "currency" TEXT DEFAULT 'BDT',
    "product" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT,
    CONSTRAINT "application_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "application_nationalId_fkey" FOREIGN KEY ("nationalId") REFERENCES "nidRecord" ("nationalId") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_application" ("accountType", "backNidImage", "backNidImagePublicId", "branchId", "contactNumber", "country", "createdAt", "currency", "dateOfBirth", "fatherName", "frontNidImage", "frontNidImagePublicId", "id", "mockApiResponse", "motherName", "nameBn", "nameEn", "nationalId", "ocrText", "ownershipType", "permanentDistrict", "permanentHouse", "permanentPostOffice", "permanentRoad", "photo", "presentDistrict", "presentHouse", "presentPostOffice", "presentRoad", "product", "transactionPlan", "updatedAt") SELECT "accountType", "backNidImage", "backNidImagePublicId", "branchId", "contactNumber", "country", "createdAt", "currency", "dateOfBirth", "fatherName", "frontNidImage", "frontNidImagePublicId", "id", "mockApiResponse", "motherName", "nameBn", "nameEn", "nationalId", "ocrText", "ownershipType", "permanentDistrict", "permanentHouse", "permanentPostOffice", "permanentRoad", "photo", "presentDistrict", "presentHouse", "presentPostOffice", "presentRoad", "product", "transactionPlan", "updatedAt" FROM "application";
DROP TABLE "application";
ALTER TABLE "new_application" RENAME TO "application";
CREATE UNIQUE INDEX "application_contactNumber_key" ON "application"("contactNumber");
CREATE INDEX "application_nationalId_idx" ON "application"("nationalId");
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");
CREATE TABLE "new_branch" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "contactNumber" TEXT NOT NULL,
    "house" TEXT NOT NULL,
    "road" TEXT NOT NULL,
    "postOffice" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_branch" ("contactNumber", "createdAt", "district", "house", "id", "name", "postOffice", "road", "updatedAt") SELECT "contactNumber", "createdAt", "district", "house", "id", "name", "postOffice", "road", "updatedAt" FROM "branch";
DROP TABLE "branch";
ALTER TABLE "new_branch" RENAME TO "branch";
CREATE INDEX "branch_createdAt_idx" ON "branch"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
