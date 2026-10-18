-- CreateTable
CREATE TABLE "application" (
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
    "nidId" TEXT NOT NULL,
    CONSTRAINT "application_nidId_fkey" FOREIGN KEY ("nidId") REFERENCES "nidRecord" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "nidRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nidId" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameBn" TEXT NOT NULL,
    "fatherName" TEXT NOT NULL,
    "motherName" TEXT NOT NULL,
    "dateOfBirth" DATETIME NOT NULL,
    "house" TEXT NOT NULL,
    "road" TEXT NOT NULL,
    "postOffice" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'Bangladesh',
    "bloodGroup" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "birthplace" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "application_nidId_key" ON "application"("nidId");

-- CreateIndex
CREATE INDEX "application_nidId_idx" ON "application"("nidId");

-- CreateIndex
CREATE INDEX "application_createdAt_idx" ON "application"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "nidRecord_nidId_key" ON "nidRecord"("nidId");

-- CreateIndex
CREATE INDEX "nidRecord_nidId_idx" ON "nidRecord"("nidId");

-- CreateIndex
CREATE INDEX "nidRecord_createdAt_idx" ON "nidRecord"("createdAt");
