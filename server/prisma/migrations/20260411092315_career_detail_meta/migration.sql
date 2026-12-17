-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Career" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "languages" TEXT NOT NULL,
    "avgSalary" TEXT NOT NULL,
    "demand" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "skills" TEXT NOT NULL,
    "roadmapTopic" TEXT NOT NULL,
    "detailMeta" TEXT NOT NULL DEFAULT '{}'
);
INSERT INTO "new_Career" ("avgSalary", "category", "demand", "description", "id", "languages", "roadmapTopic", "skills", "title") SELECT "avgSalary", "category", "demand", "description", "id", "languages", "roadmapTopic", "skills", "title" FROM "Career";
DROP TABLE "Career";
ALTER TABLE "new_Career" RENAME TO "Career";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
