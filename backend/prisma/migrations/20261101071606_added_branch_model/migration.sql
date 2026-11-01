-- CreateTable
CREATE TABLE "branch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "contactNumber" TEXT NOT NULL,
    "house" TEXT,
    "road" TEXT,
    "postOffice" TEXT,
    "district" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "branch_contactNumber_key" ON "branch"("contactNumber");

-- CreateIndex
CREATE INDEX "branch_createdAt_idx" ON "branch"("createdAt");
