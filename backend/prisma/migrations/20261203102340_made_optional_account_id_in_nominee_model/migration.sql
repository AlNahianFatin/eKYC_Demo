-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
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
    "accountId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "nominee_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "nominee_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "account" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_nominee" ("accountId", "applicationId", "area", "backNidImage", "backNidImagePublicId", "country", "createdAt", "dateOfBirth", "district", "division", "documentType", "frontNidImage", "frontNidImagePublicId", "id", "name", "nidNumber", "nomineeImage", "nomineeImagePublicId", "postOffice", "postalCode", "relation", "updatedAt") SELECT "accountId", "applicationId", "area", "backNidImage", "backNidImagePublicId", "country", "createdAt", "dateOfBirth", "district", "division", "documentType", "frontNidImage", "frontNidImagePublicId", "id", "name", "nidNumber", "nomineeImage", "nomineeImagePublicId", "postOffice", "postalCode", "relation", "updatedAt" FROM "nominee";
DROP TABLE "nominee";
ALTER TABLE "new_nominee" RENAME TO "nominee";
CREATE UNIQUE INDEX "nominee_applicationId_key" ON "nominee"("applicationId");
CREATE UNIQUE INDEX "nominee_accountId_key" ON "nominee"("accountId");
CREATE INDEX "nominee_applicationId_idx" ON "nominee"("applicationId");
CREATE INDEX "nominee_createdAt_idx" ON "nominee"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
