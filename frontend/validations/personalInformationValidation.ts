
import { z } from "zod";

export const SubmitPersonalInformationValidationSchema = z
    .object({
        nameBn: z
            .string()
            .trim()
            .min(3, "Please enter your name in Bangla")
            .max(100, "Name cannot exceed 100 characters"),

        fatherName: z
            .string()
            .trim()
            .min(3, "Please enter your father's name")
            .max(100, "Father's name cannot exceed 100 characters"),

        motherName: z
            .string()
            .trim()
            .min(3, "Please enter your mother's name")
            .max(100, "Mother's name cannot exceed 100 characters"),

        maritalStatus: z.enum(
            ["SINGLE", "MARRIED", "DIVORCED"],
            { error: "Please select your marital status" }
        ),

        spouseName: z.string().trim().max(
            100,
            "Spouse name cannot exceed 100 characters"
        ),

        gender: z.enum(
            ["MALE", "FEMALE"],
            { error: "Please select your gender" }
        ),

        religion: z.enum(
            ["ISLAM", "HINDUISM", "CHRISTIANITY", "BUDDHISM", "OTHERS"],
            { error: "Please select your religion" }
        ),

        email: z
            .email("Please enter a valid email address")
            .trim(),

        profession: z.enum(
            ["JOB", "BUSINESS"],
            { error: "Please select your profession" }
        ),

        professionType: z.enum(
            [
                "GOVERNMENT_EMPLOYEE",
                "PRIVATE_EMPLOYEE",
                "SELF_EMPLOYED",
                "SOLE_PROPRIETOR",
                "PARTNERSHIP",
                "LIMITED_COMPANY",
                "FREELANCER",
            ],
            { error: "Please select your profession type" }
        ),

        organizationName: z
            .string()
            .trim()
            .min(1, "Please enter your organization or business name")
            .max(150, "Organization name cannot exceed 150 characters"),

        sourceOfFund: z
            .string()
            .trim()
            .min(1, "Please enter your source of fund")
            .max(150, "Source of fund cannot exceed 150 characters"),

        monthlyIncome: z
            .string()
            .trim()
            .min(1, "Please enter your monthly income")
            .refine(
                (value) =>
                    /^\d+(\.\d{1,2})?$/.test(value) &&
                    Number.isFinite(Number(value)) &&
                    Number(value) >= 0,
                "Please enter a valid monthly income"
            ),

        nationality: z.enum(
            [
                "BANGLADESHI",
                "INDIAN",
                "PAKISTANI",
                "AMERICAN",
                "BRITISH",
                "CANADIAN",
                "AUSTRALIAN",
                "EUROPEAN",
                "OTHER",
            ],
            { error: "Please select your nationality" }
        ),

        residentialStatus: z.enum(
            ["RESIDENT", "WORK_PERMIT", "TEMPORARY", "STUDENT_PERMIT"],
            { error: "Please select your residential status" }
        ),

        eTin: z
            .string()
            .trim()
            .max(20, "e-TIN cannot exceed 20 digits")
            .regex(/^\d*$/, "e-TIN must contain numbers only")
            .optional(),
    })
    .superRefine((data, ctx) => {
        if (
            data.maritalStatus === "MARRIED" &&
            !data.spouseName.trim()
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["spouseName"],
                message: "Please enter your spouse's name",
            });
        }

        const validProfessionTypes = {
            JOB: [
                "GOVERNMENT_EMPLOYEE",
                "PRIVATE_EMPLOYEE",
                "SELF_EMPLOYED",
            ],
            BUSINESS: [
                "SOLE_PROPRIETOR",
                "PARTNERSHIP",
                "LIMITED_COMPANY",
                "FREELANCER",
            ],
        } as const;

        if (
            !validProfessionTypes[data.profession].includes(
                data.professionType as never
            )
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["professionType"],
                message: "Please select a valid profession type",
            });
        }
    });

export type PersonalInformationFormValues = z.infer<
    typeof SubmitPersonalInformationValidationSchema
>;

export type PersonalInformationErrors = Partial<
    Record<keyof PersonalInformationFormValues, string>
>;
