/*
  Warnings:

  - You are about to drop the column `district` on the `nidRecord` table. All the data in the column will be lost.
  - You are about to drop the column `house` on the `nidRecord` table. All the data in the column will be lost.
  - You are about to drop the column `nidId` on the `nidRecord` table. All the data in the column will be lost.
  - You are about to drop the column `postOffice` on the `nidRecord` table. All the data in the column will be lost.
  - You are about to drop the column `road` on the `nidRecord` table. All the data in the column will be lost.
  - Added the required column `nationalId` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `permanentDistrict` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `permanentHouse` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `permanentPostOffice` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `permanentRoad` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `photo` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `presentDistrict` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `presentHouse` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `presentPostOffice` to the `nidRecord` table without a default value. This is not possible if the table is not empty.
  - Added the required column `presentRoad` to the `nidRecord` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_nidRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nationalId" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameBn" TEXT NOT NULL,
    "fatherName" TEXT NOT NULL,
    "motherName" TEXT NOT NULL,
    "dateOfBirth" DATETIME NOT NULL,
    "photo" TEXT NOT NULL,
    "presentHouse" TEXT NOT NULL,
    "presentRoad" TEXT NOT NULL,
    "presentPostOffice" TEXT NOT NULL,
    "presentDistrict" TEXT NOT NULL,
    "permanentHouse" TEXT NOT NULL,
    "permanentRoad" TEXT NOT NULL,
    "permanentPostOffice" TEXT NOT NULL,
    "permanentDistrict" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'Bangladesh',
    "bloodGroup" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "birthplace" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_nidRecord" ("birthplace", "bloodGroup", "country", "createdAt", "dateOfBirth", "fatherName", "gender", "id", "motherName", "nameBn", "nameEn", "updatedAt") SELECT "birthplace", "bloodGroup", "country", "createdAt", "dateOfBirth", "fatherName", "gender", "id", "motherName", "nameBn", "nameEn", "updatedAt" FROM "nidRecord";
DROP TABLE "nidRecord";
ALTER TABLE "new_nidRecord" RENAME TO "nidRecord";
CREATE UNIQUE INDEX "nidRecord_nationalId_key" ON "nidRecord"("nationalId");
CREATE INDEX "nidRecord_nationalId_idx" ON "nidRecord"("nationalId");
CREATE INDEX "nidRecord_createdAt_idx" ON "nidRecord"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
