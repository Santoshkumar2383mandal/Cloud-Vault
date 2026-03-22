import { z } from "zod";

export const listTrashQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    q: z.string().trim().max(255).optional(),
    sortBy: z.enum(["trashedAt", "name", "purgeAt"]).default("trashedAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
    type: z.enum(["FILE", "FOLDER"]).optional(),
});

export type ListTrashQuerySchemaInput = z.infer<typeof listTrashQuerySchema>;