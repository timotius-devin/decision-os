-- CreateTable
CREATE TABLE "Decision" (
    "id" TEXT NOT NULL PRIMARY KEY,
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

-- CreateTable
CREATE TABLE "AgentOutput" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "decisionId" TEXT NOT NULL,
    "agentType" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'completed',
    "error" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AgentOutput_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "Decision" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
