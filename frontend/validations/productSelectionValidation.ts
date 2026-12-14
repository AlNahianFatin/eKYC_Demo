
import { z } from "zod";

export const ProductSelectionValidationSchema = z
    .object({
        accountType: z.enum(
            ["CURRENT", "SAVINGS"],
            "Please select a valid account type",
        ),

        transactionPlan: z.enum(
            ["SIMPLIFIED", "REGULAR"],
            "Please select a valid transaction plan",
        ),

        ownershipType: z.enum(
            ["INDIVIDUAL", "SHARED"],
            "Please select a valid ownership type",
        ),

        branchId: z.coerce
            .number("Please select a valid branch")
            .int("Please select a valid branch")
            .positive("Please select a valid branch"),

        currency: z
            .string()
            .trim()
            .min(1, "Please select a currency"),

        product: z.enum(
            ["PERSONAL_RETAIL", "INTEREST_FREE", "REGULAR"],
            "Please select a valid product",
        ),
    })
    .superRefine((data, ctx) => {
        const isValidProduct =
            (data.accountType === "CURRENT" &&
                data.product === "PERSONAL_RETAIL") ||
            (data.accountType === "SAVINGS" &&
                ["INTEREST_FREE", "REGULAR"].includes(data.product));

        if (!isValidProduct) {
            ctx.addIssue({
                code: "custom",
                path: ["product"],
                message: "Please select a product that matches the account type",
            });
        }
    });

export type ProductSelectionInput = z.infer<
    typeof ProductSelectionValidationSchema
>;

export type ProductSelectionFieldErrors = Partial<
    Record<keyof ProductSelectionInput, string>
>;
