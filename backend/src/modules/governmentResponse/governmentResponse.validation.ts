import { z } from "zod";

export const AddNidRecordZodSchema = z.object({
  applicationId: z.string().trim().min(3).max(100).optional(),
});

export const UpdateNidRecordZodSchema = z.object({
  id: z.string().min(1),
});
