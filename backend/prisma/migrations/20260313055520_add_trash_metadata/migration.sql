-- Safe migration: add missing columns to nodes table using IF NOT EXISTS guards
-- This ensures no data loss and is safe to run even if some columns already exist.

-- Add Cloudinary fields (were in schema but may be missing from DB)
ALTER TABLE "nodes" ADD COLUMN IF NOT EXISTS "cloudinaryPublicId" TEXT;
ALTER TABLE "nodes" ADD COLUMN IF NOT EXISTS "cloudinaryResourceType" TEXT;

-- Add timestamps (required by Prisma schema)
ALTER TABLE "nodes" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "nodes" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Add trash metadata fields
ALTER TABLE "nodes" ADD COLUMN IF NOT EXISTS "trashedAt" TIMESTAMP(3);
ALTER TABLE "nodes" ADD COLUMN IF NOT EXISTS "trashedByUserId" TEXT;
ALTER TABLE "nodes" ADD COLUMN IF NOT EXISTS "originalParentId" TEXT;
ALTER TABLE "nodes" ADD COLUMN IF NOT EXISTS "purgeAt" TIMESTAMP(3);

-- Add foreign key for trashedByUserId (only if it doesn't already exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'nodes_trashedByUserId_fkey'
    AND table_name = 'nodes'
  ) THEN
    ALTER TABLE "nodes" ADD CONSTRAINT "nodes_trashedByUserId_fkey"
      FOREIGN KEY ("trashedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Create indexes if they don't already exist
CREATE INDEX IF NOT EXISTS "nodes_trashedAt_idx" ON "nodes"("trashedAt");
CREATE INDEX IF NOT EXISTS "nodes_trashedByUserId_idx" ON "nodes"("trashedByUserId");
CREATE INDEX IF NOT EXISTS "nodes_purgeAt_idx" ON "nodes"("purgeAt");

-- Ensure public_shares table and its FK/indexes exist (from previous migration that may not have applied fully)
CREATE TABLE IF NOT EXISTS "public_shares" (
    "id" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "public_shares_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'public_shares_nodeId_fkey'
    AND table_name = 'public_shares'
  ) THEN
    ALTER TABLE "public_shares" ADD CONSTRAINT "public_shares_nodeId_fkey"
      FOREIGN KEY ("nodeId") REFERENCES "nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'public_shares_createdByUserId_fkey'
    AND table_name = 'public_shares'
  ) THEN
    ALTER TABLE "public_shares" ADD CONSTRAINT "public_shares_createdByUserId_fkey"
      FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "public_shares_token_key" ON "public_shares"("token");
CREATE INDEX IF NOT EXISTS "public_shares_nodeId_idx" ON "public_shares"("nodeId");
CREATE INDEX IF NOT EXISTS "public_shares_token_idx" ON "public_shares"("token");
CREATE INDEX IF NOT EXISTS "public_shares_createdByUserId_idx" ON "public_shares"("createdByUserId");
CREATE INDEX IF NOT EXISTS "public_shares_isActive_idx" ON "public_shares"("isActive");
