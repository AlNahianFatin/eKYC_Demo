/*
  Warnings:

  - You are about to drop the column `backImage` on the `application` table. All the data in the column will be lost.
  - You are about to drop the column `backImagePublicId` on the `application` table. All the data in the column will be lost.
  - You are about to drop the column `frontImage` on the `application` table. All the data in the column will be lost.
  - You are about to drop the column `frontImagePublicId` on the `application` table. All the data in the column will be lost.
  - Added the required column `backNidImage` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `backNidImagePublicId` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contactNumber` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `frontNidImage` to the `application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `frontNidImagePublicId` to the `application` table without a default value. This is not possible if the table is not empty.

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
    "frontNidImage" TEXT NOT NULL,
    "frontNidImagePublicId" TEXT NOT NULL,
    "backNidImage" TEXT NOT NULL,
    "backNidImagePublicId" TEXT NOT NULL,
    "ocrText" TEXT NOT NULL,
    "mockApiResponse" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT NOT NULL,
    CONSTRAINT "application_nationalId_fkey" FOREIGN KEY ("nationalId") REFERENCES "nidRecord" ("nationalId") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_application" ("country", "createdAt", "dateOfBirth", "fatherName", "id", "mockApiResponse", "motherName", "nameBn", "nameEn", "nationalId", "ocrText", "permanentDistrict", "permanentHouse", "permanentPostOffice", "permanentRoad", "photo", "presentDistrict", "presentHouse", "presentPostOffice", "presentRoad", "updatedAt") SELECT "country", "createdAt", "dateOfBirth", "fatherName", "id", "mockApiResponse", "motherName", "nameBn", "nameEn", "nationalId", "ocrText", "permanentDistrict", "permanentHouse", "permanentPostOffice", "permanentRoad", "photo", "presentDistrict", "presentHouse", "presentPostOffice", "presentRoad", "updatedAt" FROM "application";
DROP TABLE "application";
ALTER TABLE "new_application" RENAME TO "application";
CREATE UNIQUE INDEX "application_contactNumber_key" ON "application"("contactNumber");
CREATE INDEX "application_nationalId_idx" ON "application"("nationalId");
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
