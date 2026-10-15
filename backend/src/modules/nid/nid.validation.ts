import { z } from "zod";

export const nidUploadBodySchema = z.object({
  applicationId: z.string().trim().min(3).max(100).optional(),
});

export const nidRecordIdSchema = z.object({
  id: z.string().min(1),
});
