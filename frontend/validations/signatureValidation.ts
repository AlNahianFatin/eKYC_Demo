import { z } from "zod";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/jpg",
    "image/jpeg",
    "image/png",
    "image/webp",
];

export const signatureSchema = z
    .object({
        signatureImage: z
            .instanceof(File, { error: "Please upload your signature" })
            .refine(
                (file) => ALLOWED_IMAGE_TYPES.includes(file.type),
                "Please select a JPG, JPEG, PNG, or WebP image"
            )
            .refine(
                (file) => file.size <= MAX_FILE_SIZE,
                "Image size must not exceed 5 MB"
            )
            .nullable(),
    })

export type SignatureFormValues = z.infer<
    typeof signatureSchema
>;

export type SignatureErrors = Partial<
    Record<keyof SignatureFormValues, string>
>;
