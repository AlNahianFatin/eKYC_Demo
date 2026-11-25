-- CreateTable
CREATE TABLE "nominee" (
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "nominee_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "nominee_applicationId_key" ON "nominee"("applicationId");

-- CreateIndex
CREATE INDEX "nominee_applicationId_idx" ON "nominee"("applicationId");

-- CreateIndex
CREATE INDEX "nominee_createdAt_idx" ON "nominee"("createdAt");
