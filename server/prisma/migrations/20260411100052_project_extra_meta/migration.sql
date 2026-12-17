-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "estimatedDays" INTEGER NOT NULL,
    "tags" TEXT NOT NULL,
    "steps" TEXT NOT NULL,
    "githubUrl" TEXT,
    "previewUrl" TEXT,
    "coverEmoji" TEXT NOT NULL,
    "extraMeta" TEXT NOT NULL DEFAULT '{}'
);
INSERT INTO "new_Project" ("coverEmoji", "description", "difficulty", "estimatedDays", "githubUrl", "id", "language", "previewUrl", "steps", "tags", "title") SELECT "coverEmoji", "description", "difficulty", "estimatedDays", "githubUrl", "id", "language", "previewUrl", "steps", "tags", "title" FROM "Project";
DROP TABLE "Project";
ALTER TABLE "new_Project" RENAME TO "Project";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
