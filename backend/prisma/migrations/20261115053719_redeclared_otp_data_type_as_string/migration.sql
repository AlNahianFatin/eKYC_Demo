-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_temporaryOtp" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "otp" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "temporaryOtp_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "application" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_temporaryOtp" ("applicationId", "createdAt", "id", "otp", "updatedAt") SELECT "applicationId", "createdAt", "id", "otp", "updatedAt" FROM "temporaryOtp";
DROP TABLE "temporaryOtp";
ALTER TABLE "new_temporaryOtp" RENAME TO "temporaryOtp";
CREATE UNIQUE INDEX "temporaryOtp_applicationId_key" ON "temporaryOtp"("applicationId");
CREATE INDEX "temporaryOtp_createdAt_idx" ON "temporaryOtp"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
