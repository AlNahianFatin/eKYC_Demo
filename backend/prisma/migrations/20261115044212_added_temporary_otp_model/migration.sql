-- CreateTable
CREATE TABLE "temporaryOtp" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "otp" INTEGER NOT NULL,
    "applicationId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "temporaryOtp_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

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
    "photoPublicId" TEXT NOT NULL,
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
INSERT INTO "new_nidRecord" ("birthplace", "bloodGroup", "country", "createdAt", "dateOfBirth", "fatherName", "gender", "id", "motherName", "nameBn", "nameEn", "nationalId", "permanentDistrict", "permanentHouse", "permanentPostOffice", "permanentRoad", "photo", "photoPublicId", "presentDistrict", "presentHouse", "presentPostOffice", "presentRoad", "updatedAt") SELECT "birthplace", "bloodGroup", "country", "createdAt", "dateOfBirth", "fatherName", "gender", "id", "motherName", "nameBn", "nameEn", "nationalId", "permanentDistrict", "permanentHouse", "permanentPostOffice", "permanentRoad", "photo", "photoPublicId", "presentDistrict", "presentHouse", "presentPostOffice", "presentRoad", "updatedAt" FROM "nidRecord";
DROP TABLE "nidRecord";
ALTER TABLE "new_nidRecord" RENAME TO "nidRecord";
CREATE UNIQUE INDEX "nidRecord_nationalId_key" ON "nidRecord"("nationalId");
CREATE INDEX "nidRecord_nationalId_idx" ON "nidRecord"("nationalId");
CREATE INDEX "nidRecord_createdAt_idx" ON "nidRecord"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "temporaryOtp_applicationId_key" ON "temporaryOtp"("applicationId");

-- CreateIndex
CREATE INDEX "temporaryOtp_createdAt_idx" ON "temporaryOtp"("createdAt");
