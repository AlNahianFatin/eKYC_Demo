/*
  Warnings:

  - You are about to drop the column `backNidImage` on the `nominee` table. All the data in the column will be lost.
  - You are about to drop the column `backNidImagePublicId` on the `nominee` table. All the data in the column will be lost.
  - You are about to drop the column `frontNidImage` on the `nominee` table. All the data in the column will be lost.
  - You are about to drop the column `frontNidImagePublicId` on the `nominee` table. All the data in the column will be lost.
  - You are about to drop the column `nidNumber` on the `nominee` table. All the data in the column will be lost.
  - Added the required column `backDocumentImage` to the `nominee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `backDocumentImagePublicId` to the `nominee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `documentNumber` to the `nominee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `frontDocumentImage` to the `nominee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `frontDocumentImagePublicId` to the `nominee` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_nominee" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "dateOfBirth" TEXT NOT NULL,
    "relation" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "documentNumber" TEXT NOT NULL,
    "nomineeImage" TEXT NOT NULL,
    "nomineeImagePublicId" TEXT NOT NULL,
    "frontDocumentImage" TEXT NOT NULL,
    "frontDocumentImagePublicId" TEXT NOT NULL,
    "backDocumentImage" TEXT NOT NULL,
    "backDocumentImagePublicId" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "division" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "postOffice" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "accountId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "nominee_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "nominee_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "account" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_nominee" ("accountId", "applicationId", "area", "country", "createdAt", "dateOfBirth", "district", "division", "documentType", "id", "name", "nomineeImage", "nomineeImagePublicId", "postOffice", "postalCode", "relation", "updatedAt") SELECT "accountId", "applicationId", "area", "country", "createdAt", "dateOfBirth", "district", "division", "documentType", "id", "name", "nomineeImage", "nomineeImagePublicId", "postOffice", "postalCode", "relation", "updatedAt" FROM "nominee";
DROP TABLE "nominee";
ALTER TABLE "new_nominee" RENAME TO "nominee";
CREATE UNIQUE INDEX "nominee_applicationId_key" ON "nominee"("applicationId");
CREATE UNIQUE INDEX "nominee_accountId_key" ON "nominee"("accountId");
CREATE INDEX "nominee_applicationId_idx" ON "nominee"("applicationId");
CREATE INDEX "nominee_createdAt_idx" ON "nominee"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
