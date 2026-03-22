import { z } from "zod";

export const createPublicLinkSchema = z.object({
    nodeId: z.string().min(1, "Node ID is required"),
    expiresAt: z
        .string()
        .datetime()
        .optional()
        .nullable()
        .transform((v) => (v ? new Date(v) : null)),
});

export type CreatePublicLinkInput = z.infer<typeof createPublicLinkSchema>;
