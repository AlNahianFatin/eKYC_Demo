-- CreateTable
CREATE TABLE "application" (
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
    "frontImage" TEXT NOT NULL,
    "frontImagePublicId" TEXT NOT NULL,
    "backImage" TEXT NOT NULL,
    "backImagePublicId" TEXT NOT NULL,
    "ocrText" TEXT NOT NULL,
    "mockApiResponse" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nationalId" TEXT NOT NULL,
    CONSTRAINT "application_nationalId_fkey" FOREIGN KEY ("nationalId") REFERENCES "nidRecord" ("nationalId") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "nidRecord" (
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
    "country" TEXT NOT NULL DEFAULT 'বাংলাদেশ',
    "bloodGroup" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "birthplace" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "application_nationalId_key" ON "application"("nationalId");

-- CreateIndex
CREATE INDEX "application_nationalId_idx" ON "application"("nationalId");

-- CreateIndex
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "nidRecord_nationalId_key" ON "nidRecord"("nationalId");

-- CreateIndex
CREATE INDEX "nidRecord_nationalId_idx" ON "nidRecord"("nationalId");

-- CreateIndex
CREATE INDEX "nidRecord_createdAt_idx" ON "nidRecord"("createdAt");
