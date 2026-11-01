/*
  Warnings:

  - Made the column `district` on table `branch` required. This step will fail if there are existing NULL values in that column.
  - Made the column `house` on table `branch` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `branch` required. This step will fail if there are existing NULL values in that column.
  - Made the column `postOffice` on table `branch` required. This step will fail if there are existing NULL values in that column.
  - Made the column `road` on table `branch` required. This step will fail if there are existing NULL values in that column.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_branch" (
    "id" TEXT NOT NULL PRIMARY KEY,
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
