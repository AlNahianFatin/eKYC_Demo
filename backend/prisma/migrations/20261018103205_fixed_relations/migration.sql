/*
  Warnings:

  - You are about to drop the column `nidId` on the `application` table. All the data in the column will be lost.
  - Added the required column `nationalId` to the `application` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_application" (
    "applicationId" TEXT NOT NULL PRIMARY KEY,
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
INSERT INTO "new_application" ("applicationId", "backFileName", "backImage", "backMimeType", "createdAt", "frontFileName", "frontImage", "frontMimeType", "mockApiResponse", "ocrText", "updatedAt") SELECT "applicationId", "backFileName", "backImage", "backMimeType", "createdAt", "frontFileName", "frontImage", "frontMimeType", "mockApiResponse", "ocrText", "updatedAt" FROM "application";
DROP TABLE "application";
ALTER TABLE "new_application" RENAME TO "application";
CREATE UNIQUE INDEX "application_nationalId_key" ON "application"("nationalId");
CREATE INDEX "application_nationalId_idx" ON "application"("nationalId");
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
