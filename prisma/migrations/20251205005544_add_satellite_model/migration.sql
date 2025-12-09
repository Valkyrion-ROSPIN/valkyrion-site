-- CreateTable
CREATE TABLE "Satellite" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "noradId" TEXT,
    "type" TEXT NOT NULL,
    "orbitAlt" REAL,
    "inclination" REAL,
    "raan" REAL,
    "color" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Task" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "dueAt" DATETIME,
    "createdById" TEXT NOT NULL,
    "assignedToUserId" TEXT,
    "assignedToDivisionId" TEXT,
    "missionId" TEXT,
    "alertId" TEXT,
    "satelliteId" TEXT,
    CONSTRAINT "Task_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Task_assignedToUserId_fkey" FOREIGN KEY ("assignedToUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Task_assignedToDivisionId_fkey" FOREIGN KEY ("assignedToDivisionId") REFERENCES "Division" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Task_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Task_satelliteId_fkey" FOREIGN KEY ("satelliteId") REFERENCES "Satellite" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Task" ("alertId", "assignedToDivisionId", "assignedToUserId", "createdAt", "createdById", "description", "dueAt", "id", "missionId", "priority", "status", "title", "updatedAt") SELECT "alertId", "assignedToDivisionId", "assignedToUserId", "createdAt", "createdById", "description", "dueAt", "id", "missionId", "priority", "status", "title", "updatedAt" FROM "Task";
DROP TABLE "Task";
ALTER TABLE "new_Task" RENAME TO "Task";
CREATE UNIQUE INDEX "Task_alertId_key" ON "Task"("alertId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
