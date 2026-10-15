-- CreateTable
CREATE TABLE "nidRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "applicationId" TEXT NOT NULL,
    "frontImage" BLOB NOT NULL,
    "frontMimeType" TEXT NOT NULL,
    "frontFileName" TEXT NOT NULL,
    "backImage" BLOB NOT NULL,
    "backMimeType" TEXT NOT NULL,
    "backFileName" TEXT NOT NULL,
    "ocrText" TEXT NOT NULL,
    "mockApiResponse" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "nidRecord_applicationId_key" ON "nidRecord"("applicationId");

-- CreateIndex
CREATE INDEX "nidRecord_createdAt_idx" ON "nidRecord"("createdAt");
