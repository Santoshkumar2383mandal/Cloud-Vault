import { z } from "zod";

/** Validates the :id param (file node id). */
export const fileIdParamSchema = z.object({
    id: z.string().cuid(),
});

/** Validates the :versionId param. */
export const versionIdParamSchema = z.object({
    id: z.string().cuid(),
    versionId: z.string().cuid(),
});

/** Validates diff query parameters. */
export const diffQuerySchema = z.object({
    from: z.string().cuid("'from' must be a valid version id"),
    to: z.string().cuid("'to' must be a valid version id"),
});

export type FileIdParamInput = z.infer<typeof fileIdParamSchema>;
export type VersionIdParamInput = z.infer<typeof versionIdParamSchema>;
export type DiffQueryInput = z.infer<typeof diffQuerySchema>;
