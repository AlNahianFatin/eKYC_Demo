// import { z } from "zod";
// import { Documents, Relations } from "@/types/NomineeInformation.type";

// const MAX_FILE_SIZE = 5 * 1024 * 1024;

// const ALLOWED_IMAGE_TYPES = [
//     "image/jpeg",
//     "image/png",
//     "image/webp",
// ];

// const imageSchema = z
//     .instanceof(File, { error: "Please upload an image" })
//     .refine(
//         (file) => ALLOWED_IMAGE_TYPES.includes(file.type),
//         "Please select a JPG, JPEG, PNG, or WebP image"
//     )
//     .refine(
//         (file) => file.size <= MAX_FILE_SIZE,
//         "Image size must not exceed 5 MB"
//     );

// export const nomineeInformationSchema = z
//     .object({
//         name: z
//             .string("Please enter nominee's valid name")
//             .trim()
//             .min(5, "Nominee's name is required")
//             .max(255, "Nominee's name cannot be greater than 255 characters"),

//         dateOfBirth: z
//             .string("Please select valid date of birth")
//             .min(1, "Please select the date of birth")
//             .trim(),

//         relation: z
//             .enum(Relations, "Please select a valid relation with the nominee"),

//         documentType: z
//             .enum(Documents, "Please select a valid document type"),

//         documentNumber: z
//             .string()
//             .trim()
//             .length(10, "Please enter the 10-digit NID number"),

//         nomineeImage: imageSchema,
//         frontImage: imageSchema,
//         backImage: imageSchema,

//         area: z
//             .string("Please enter valid area")
//             .trim()
//             .min(3, "Area cannot be within just 3 characters")
//             .max(255, "Area cannot be greater than 255 characters"),

//         country: z
//             .string("Please select a valid country")
//             .min(1, "Please select nominee's country"),

//         division: z
//             .string("Please select a valid division")
//             .min(1, "Please select nominee's division"),

//         district: z
//             .string("Please select a valid district")
//             .min(1, "Please select nominee's district"),

//         postOffice: z
//             .string("Please select a valid post office")
//             .min(1, "Please select nominee's post office"),

//         postalCode: z
//             .string("Please select a valid post office")
//             .min(1, "Please select nominee's post office"),
//     })
//     .superRefine((data, ctx) => {
//         if (data.documentType === Documents.NID) {
//             if (!/^\d{10}$/.test(data.documentNumber)) {
//                 ctx.addIssue({
//                     code: "custom",
//                     path: ["documentNumber"],
//                     message: "Please enter a valid 10-digit NID number",
//                 });
//             }
//         } else if (!data.documentNumber.trim()) {
//             ctx.addIssue({
//                 code: "custom",
//                 path: ["documentNumber"],
//                 message: `Please enter your ${data.documentType === Documents.PASSPORT
//                         ? "passport"
//                         : "driving license"
//                     } number`,
//             });
//         }
//     });

// export type NomineeInformationFormValues = z.infer<
//     typeof nomineeInformationSchema
// >;

// export type NomineeInformationErrors = Partial<
//     Record<keyof NomineeInformationFormValues, string>
// >;



import { z } from "zod";
import { NomineeDocuments, NomineeRelations } from "@/types/NomineeInformation.type";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const imageSchema = z
    .instanceof(File, { error: "Please upload an image" })
    .refine(
        (file) => ALLOWED_IMAGE_TYPES.includes(file.type),
        "Please select a JPG, JPEG, PNG, or WebP image"
    )
    .refine(
        (file) => file.size <= MAX_FILE_SIZE,
        "Image size must not exceed 5 MB"
    );

export const nomineeInformationSchema = z
    .object({
        name: z
            .string("Please enter nominee's valid name")
            .trim()
            .min(5, "Nominee's name is required")
            .max(255, "Nominee's name cannot be greater than 255 characters"),

        dateOfBirth: z
            .string("Please select valid date of birth")
            .min(1, "Please select the date of birth")
            .trim(),

        relation: z
            .enum(NomineeRelations, "Please select a valid relation with the nominee"),

        documentType: z
            .enum(NomineeDocuments, "Please select a valid document type"),

        documentNumber: z
            .string("Please enter your document number")
            .trim()
            .min(1, "Document number is required"),

        nomineeImage: imageSchema,
        frontDocumentImage: imageSchema,
        backDocumentImage: imageSchema,

        area: z
            .string("Please enter valid area")
            .trim()
            .min(3, "Area cannot be within just 3 characters")
            .max(255, "Area cannot be greater than 255 characters"),

        country: z
            .string("Please select a valid country")
            .min(1, "Please select nominee's country"),

        division: z
            .string("Please select a valid division")
            .min(1, "Please select nominee's division"),

        district: z
            .string("Please select a valid district")
            .min(1, "Please select nominee's district"),

        postOffice: z
            .string("Please select a valid post office")
            .min(1, "Please select nominee's post office"),

        postalCode: z
            .string("Please select a valid post office")
            .min(1, "Please select nominee's post office"),
    })
    .superRefine((data, ctx) => {
        const docNum = data.documentNumber;

        if (data.documentType === NomineeDocuments.NID) {
            // Validates strictly 10 or 13 numeric digits
            if (!/^\d{10}$|^\d{13}$/.test(docNum)) {
                ctx.addIssue({
                    code: "custom",
                    path: ["documentNumber"],
                    message: "Please enter a valid 10 or 13-digit NID number",
                });
            }
        } else if (data.documentType === NomineeDocuments.PASSPORT) {
            // Validates exactly 9 alphanumeric characters
            if (docNum.length !== 9) {
                ctx.addIssue({
                    code: "custom",
                    path: ["documentNumber"],
                    message: "Passport number must be exactly 9 characters long",
                });
            }
        } else {
            // Fallback for Driving License or other documents (flexible length)
            if (!docNum) {
                ctx.addIssue({
                    code: "custom",
                    path: ["documentNumber"],
                    message: "Please enter your driving license number",
                });
            }
        }
    });

export type NomineeInformationFormValues = z.infer<
    typeof nomineeInformationSchema
>;

export type NomineeInformationErrors = Partial<
    Record<keyof NomineeInformationFormValues, string>
>;