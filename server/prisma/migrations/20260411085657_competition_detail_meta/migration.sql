-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Competition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "goldValue" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "organizer" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "requirements" TEXT NOT NULL,
    "awards" TEXT NOT NULL,
    "officialUrl" TEXT NOT NULL,
    "tips" TEXT NOT NULL,
    "detailMeta" TEXT NOT NULL DEFAULT '{}'
);
INSERT INTO "new_Competition" ("awards", "category", "description", "frequency", "goldValue", "id", "level", "name", "officialUrl", "organizer", "requirements", "shortName", "tips") SELECT "awards", "category", "description", "frequency", "goldValue", "id", "level", "name", "officialUrl", "organizer", "requirements", "shortName", "tips" FROM "Competition";
DROP TABLE "Competition";
ALTER TABLE "new_Competition" RENAME TO "Competition";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
