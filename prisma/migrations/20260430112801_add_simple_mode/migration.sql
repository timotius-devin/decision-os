-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Decision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mode" TEXT NOT NULL DEFAULT 'advanced',
    "conversation" TEXT,
    "title" TEXT NOT NULL,
    "background" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "constraints" TEXT NOT NULL,
    "options" TEXT NOT NULL,
    "stakeholders" TEXT NOT NULL,
    "timeHorizon" TEXT NOT NULL,
    "riskTolerance" TEXT NOT NULL,
    "currentLeaning" TEXT NOT NULL,
    "deadline" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "confidenceScore" INTEGER,
    "finalDecision" TEXT,
    "expectedOutcome" TEXT,
    "actualOutcome" TEXT,
    "lessonLearned" TEXT,
    "outcomeRating" TEXT,
    "reviewDate" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Decision" ("actualOutcome", "background", "confidenceScore", "constraints", "createdAt", "currentLeaning", "deadline", "expectedOutcome", "finalDecision", "goal", "id", "lessonLearned", "options", "outcomeRating", "reviewDate", "riskTolerance", "stakeholders", "status", "timeHorizon", "title", "updatedAt") SELECT "actualOutcome", "background", "confidenceScore", "constraints", "createdAt", "currentLeaning", "deadline", "expectedOutcome", "finalDecision", "goal", "id", "lessonLearned", "options", "outcomeRating", "reviewDate", "riskTolerance", "stakeholders", "status", "timeHorizon", "title", "updatedAt" FROM "Decision";
DROP TABLE "Decision";
ALTER TABLE "new_Decision" RENAME TO "Decision";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
