
import { z } from "zod";
import { Services } from "@/types/AccountInformation.type";

export const accountInformationSchema = z
    .object({
        services: z
            .array(z.enum(Services))
            .min(1, "Please select at least one service"),

        debitCardName: z
            .string()
            .trim()
            .max(26, "Debit card name cannot exceed 26 characters"),

        usaCitizen: z
            .boolean("Please select your FATCA declaration")
        ,

        beenInPublicFunctions: z
            .boolean("Please select your engagement in prominent public functions"),

        beenHighOfficial: z
            .boolean("Please select your engagement in international organization"),

        relativeInPublicFunctions: z
            .boolean("Please select your connection in prominent public functions"),

        relativeHighOfficial: z
            .boolean("Please select your connection in international organization"),
    })
    .superRefine((data, ctx) => {
        if (
            data.services.length > 0 &&
            !data.debitCardName
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["debitCardName"],
                message: "Please enter your preferred name for the debit card",
            });
        }
    });

export type AccountInformationFormValues = z.infer<
    typeof accountInformationSchema
>;

export type AccountInformationErrors = Partial<
    Record<keyof AccountInformationFormValues, string>
>;
