/**
 * One-time migration script: create FileVersion v1 rows for every existing FILE node.
 *
 * This ensures that files created before the versioning feature was introduced
 * are seamlessly integrated into the new version history system.
 *
 * Run with: npx ts-node scripts/migrate-initial-versions.ts
 * (or via npx tsx scripts/migrate-initial-versions.ts)
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    // Only process FILE nodes that do NOT already have a FileVersion row.
    // This makes the script safe to re-run (idempotent).
    const filesWithoutVersions = await prisma.node.findMany({
        where: {
            type: "FILE",
            deletedAt: null,
            versions: {
                none: {},
            },
        },
        select: {
            id: true,
            ownerId: true,
            mimeType: true,
            size: true,
            extension: true,
            cloudinaryPublicId: true,
            cloudinaryResourceType: true,
        },
    });

    console.log(`Found ${filesWithoutVersions.length} FILE nodes without version history.`);

    let created = 0;
    let skipped = 0;

    for (const file of filesWithoutVersions) {
        // Skip files that lack required Cloudinary metadata (edge-case safety).
        if (!file.cloudinaryPublicId || !file.cloudinaryResourceType || !file.mimeType) {
            console.warn(`Skipping node ${file.id}: missing Cloudinary or MIME metadata.`);
            skipped++;
            continue;
        }

        await prisma.fileVersion.create({
            data: {
                nodeId: file.id,
                versionNumber: 1,
                uploadedByUserId: file.ownerId,
                cloudinaryPublicId: file.cloudinaryPublicId,
                cloudinaryResourceType: file.cloudinaryResourceType,
                mimeType: file.mimeType,
                size: file.size ?? 0,
                extension: file.extension,
            },
        });

        created++;
    }

    console.log(`Migration complete. Created: ${created}, Skipped: ${skipped}`);
}

main()
    .catch((error) => {
        console.error("Migration failed:", error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
