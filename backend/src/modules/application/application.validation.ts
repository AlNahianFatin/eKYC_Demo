import { z } from "zod";
import {
  AccountType,
  BangladeshDivision,
  MailingAddress,
  OwnershipType,
  Product,
  TransactionPlan,
} from "../../../generated/prisma/enums";

export const SubmitContactNumberZodSchema = z.object({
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

export const EnterOtpZodSchema = z.object({
  otp: z
    .string()
    .length(6, "Please provide the valid 6-digits OTP sent to your provided mobile number")
    .refine((val) => val === "" || /\d{6}$/.test(val), {
      message: "Please provide a valid Bangladeshi mobile number",
    }),
});

export const nidUploadBodyZodSchema = z.object({
  applicationId: z.string().trim().min(3).max(100).optional(),
});

// export const nidRecordIdSchema = z.object({
//   id: z.string().min(1),
// });

export const selectProductZodSchema = z.object({
  accountType: z.enum(
    [AccountType.CURRENT, AccountType.SAVINGS],
    "Please enter a valid account type",
  ),
  transactionPlan: z.enum(
    [TransactionPlan.SIMPLIFIED, TransactionPlan.REGULAR],
    "Please enter a valid transaction plan",
  ),
  ownershipType: z.enum(
    [OwnershipType.INDIVIDUAL, OwnershipType.SHARED],
    "Please enter a valid ownership type",
  ),
  branchId: z.coerce.number("Invalid branch ID"),
  currency: z.string().min(1),
  product: z.enum(
    [Product.PERSONAL_RETAIL, Product.INTEREST_FREE, Product.REGULAR],
    "Please enter a valid product type",
  ),
});

export const addContactInfoZodSchema = z.object({
  permanentAddress: z
    .string("Permanent address must be valid address")
    .min(5, "Please enter valid permanent address"),
  permanentCountry: z
    .string("Permanent country must be valid country")
    .min(5, "Please select valid permanent country"),
  permanentDivision: z
    .enum(BangladeshDivision, "Permanent division must be valid bangladeshi division"),
  permanentDistrict: z
    .string("Permanent district must be valid district")
    .min(2, "Please select valid permanent district"),
  permanentSubDistrict: z
    .string("Permanent subdistrict must be valid subdistrict")
    .min(5, "Please select valid permanent subdistrict"),
  permanentPostOffice: z
    .string("Permanent post office must be valid post office")
    .min(5, "Please select valid permanent post office"),
  permanentPostalCode: z
    .coerce.number("Please select a valid post office"),

  presentAddress: z
    .string("Present address must be valid address")
    .min(5, "Please enter valid present address"),
  presentCountry: z
    .string("Present country must be valid country")
    .min(5, "Please select valid present country"),
  presentDivision: z
    .enum(BangladeshDivision, "Present division must be valid bangladeshi division"),
  presentDistrict: z
    .string("Present district must be valid district")
    .min(2, "Please select valid present district"),
  presentSubDistrict: z
    .string("Present subdistrict must be valid subdistrict")
    .min(5, "Please select valid present subdistrict"),
  presentPostOffice: z
    .string("Present post office must be valid post office")
    .min(5, "Please select valid present post office"),
  presentPostalCode: z
    .coerce.number("Please select a valid post office"),


  preferredMailingAddress: z.enum(MailingAddress, "Please select either 'PERMANENT' or 'PRESENT' address as your preferred mailing address")
});
