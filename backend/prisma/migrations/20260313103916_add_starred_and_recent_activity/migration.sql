-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('OPENED', 'UPLOADED', 'MODIFIED');

-- CreateTable
CREATE TABLE "starred_items" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "starred_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recent_activity" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,
    "activityType" "ActivityType" NOT NULL,
    "lastAccessedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recent_activity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "starred_items_userId_idx" ON "starred_items"("userId");

-- CreateIndex
CREATE INDEX "starred_items_nodeId_idx" ON "starred_items"("nodeId");

-- CreateIndex
CREATE UNIQUE INDEX "starred_items_userId_nodeId_key" ON "starred_items"("userId", "nodeId");

-- CreateIndex
CREATE INDEX "recent_activity_userId_idx" ON "recent_activity"("userId");

-- CreateIndex
CREATE INDEX "recent_activity_userId_lastAccessedAt_idx" ON "recent_activity"("userId", "lastAccessedAt");

-- CreateIndex
CREATE INDEX "recent_activity_nodeId_idx" ON "recent_activity"("nodeId");

-- CreateIndex
CREATE UNIQUE INDEX "recent_activity_userId_nodeId_key" ON "recent_activity"("userId", "nodeId");

-- AddForeignKey
ALTER TABLE "starred_items" ADD CONSTRAINT "starred_items_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "starred_items" ADD CONSTRAINT "starred_items_nodeId_fkey" FOREIGN KEY ("nodeId") REFERENCES "nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recent_activity" ADD CONSTRAINT "recent_activity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recent_activity" ADD CONSTRAINT "recent_activity_nodeId_fkey" FOREIGN KEY ("nodeId") REFERENCES "nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
