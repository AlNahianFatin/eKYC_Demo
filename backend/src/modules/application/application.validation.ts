import { number, z } from "zod";
import { AccountType, OwnershipType, Product, TransactionPlan } from "../../../generated/prisma/enums";

export const AddContactNumberZodSchema = z.object({
  contactNumber: z
    .string()
    .length(11, "Please provide a valid 11-digits mobile number")
    .refine((val) => val === "" || /^01[3-9]\d{8}$/.test(val), {
      message: "Please provide a valid Bangladeshi mobile number",
    }),
});

//* GP - 017, 013
//* BL - 019, 014
//* Airtel - 016
//* Robi - 018
//* TeleTalk - 01512345678
//! City Cell - 011 (Already dead)
//! there is no 012
//todo we need to confirm from [3-9]

//? Either +880, 880, 0

export const nidUploadBodyZodSchema = z.object({
  applicationId: z.string().trim().min(3).max(100).optional(),
});

// export const nidRecordIdSchema = z.object({
//   id: z.string().min(1),
// });

export const selectProductZodSchema = z.object({
  accountType: z.enum(
    [
      AccountType.CURRENT,
      AccountType.SAVINGS,
    ],
    "Please enter a valid account type",
  ),
  transactionPlan: z.enum(
    [
      TransactionPlan.SIMPLIFIED,
      TransactionPlan.REGULAR,
    ],
    "Please enter a valid transaction plan",
  ),
  ownershipType: z.enum(
    [
      OwnershipType.INDIVIDUAL,
      OwnershipType.SHARED,
    ],
    "Please enter a valid ownership type",
  ),
  branchId: z.coerce.number("Invalid branch ID"),
  currency: z.string().min(1),
  product: z.enum(
    [
      Product.PERSONAL_RETAIL,
      Product.INTEREST_FREE,
      Product.REGULAR,
    ],
    "Please enter a valid product type",
  ),
});
