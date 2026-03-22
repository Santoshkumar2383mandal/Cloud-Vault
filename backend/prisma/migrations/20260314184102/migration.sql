-- CreateTable
CREATE TABLE "file_versions" (
    "id" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "uploadedByUserId" TEXT NOT NULL,
    "cloudinaryPublicId" TEXT NOT NULL,
    "cloudinaryResourceType" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "extension" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "file_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "file_versions_nodeId_idx" ON "file_versions"("nodeId");

-- CreateIndex
CREATE INDEX "file_versions_uploadedByUserId_idx" ON "file_versions"("uploadedByUserId");

-- CreateIndex
CREATE INDEX "file_versions_createdAt_idx" ON "file_versions"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "file_versions_nodeId_versionNumber_key" ON "file_versions"("nodeId", "versionNumber");

-- AddForeignKey
ALTER TABLE "file_versions" ADD CONSTRAINT "file_versions_nodeId_fkey" FOREIGN KEY ("nodeId") REFERENCES "nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "file_versions" ADD CONSTRAINT "file_versions_uploadedByUserId_fkey" FOREIGN KEY ("uploadedByUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
