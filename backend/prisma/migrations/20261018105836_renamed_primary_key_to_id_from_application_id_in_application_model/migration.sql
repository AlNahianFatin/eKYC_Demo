/*
  Warnings:

  - The primary key for the `application` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `applicationId` on the `application` table. All the data in the column will be lost.
  - The required column `id` was added to the `application` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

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
    "presentHouse" TEXT,
    "presentRoad" TEXT,
    "presentPostOffice" TEXT,
    "presentDistrict" TEXT,
    "permanentHouse" TEXT,
    "permanentRoad" TEXT,
    "permanentPostOffice" TEXT,
    "permanentDistrict" TEXT,
    "country" TEXT DEFAULT 'Bangladesh',
    "frontImage" BLOB NOT NULL,
    "frontMimeType" TEXT NOT NULL,
    "frontFileName" TEXT NOT NULL,
    "backImage" BLOB NOT NULL,
    "backMimeType" TEXT NOT NULL,
    "backFileName" TEXT NOT NULL,
    "ocrText" TEXT NOT NULL,
    "mockApiResponse" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT NOT NULL,
    CONSTRAINT "application_nationalId_fkey" FOREIGN KEY ("nationalId") REFERENCES "nidRecord" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_application" ("backFileName", "backImage", "backMimeType", "country", "createdAt", "dateOfBirth", "fatherName", "frontFileName", "frontImage", "frontMimeType", "mockApiResponse", "motherName", "nameBn", "nameEn", "nationalId", "ocrText", "permanentDistrict", "permanentHouse", "permanentPostOffice", "permanentRoad", "photo", "presentDistrict", "presentHouse", "presentPostOffice", "presentRoad", "updatedAt") SELECT "backFileName", "backImage", "backMimeType", "country", "createdAt", "dateOfBirth", "fatherName", "frontFileName", "frontImage", "frontMimeType", "mockApiResponse", "motherName", "nameBn", "nameEn", "nationalId", "ocrText", "permanentDistrict", "permanentHouse", "permanentPostOffice", "permanentRoad", "photo", "presentDistrict", "presentHouse", "presentPostOffice", "presentRoad", "updatedAt" FROM "application";
DROP TABLE "application";
ALTER TABLE "new_application" RENAME TO "application";
CREATE UNIQUE INDEX "application_nationalId_key" ON "application"("nationalId");
CREATE INDEX "application_nationalId_idx" ON "application"("nationalId");
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
