import { z } from "zod";
import {
  AccountServices,
  AccountType,
  BangladeshDivision,
  MailingAddress,
  NomineeDocuments,
  NomineeRelations,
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
    .length(
      6,
      "Please provide the valid 6-digits OTP sent to your provided mobile number",
    )
    .refine((val) => val === "" || /\d{6}$/.test(val), {
      message: "Please provide a valid Bangladeshi mobile number",
    }),
});

export const nidUploadBodyZodSchema = z.object({
  applicationId: z.string().trim().min(3).max(100).optional(),
});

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
  permanentDivision: z.enum(
    BangladeshDivision,
    "Permanent division must be valid bangladeshi division",
  ),
  permanentDistrict: z
    .string("Permanent district must be valid district")
    .min(2, "Please select valid permanent district"),
  permanentSubDistrict: z
    .string("Permanent subdistrict must be valid subdistrict")
    .min(5, "Please select valid permanent subdistrict"),
  permanentPostOffice: z
    .string("Permanent post office must be valid post office")
    .min(5, "Please select valid permanent post office"),
  permanentPostalCode: z.coerce.number("Please select a valid post office"),

  presentAddress: z
    .string("Present address must be valid address")
    .min(5, "Please enter valid present address"),
  presentCountry: z
    .string("Present country must be valid country")
    .min(5, "Please select valid present country"),
  presentDivision: z.enum(
    BangladeshDivision,
    "Present division must be valid bangladeshi division",
  ),
  presentDistrict: z
    .string("Present district must be valid district")
    .min(2, "Please select valid present district"),
  presentSubDistrict: z
    .string("Present subdistrict must be valid subdistrict")
    .min(5, "Please select valid present subdistrict"),
  presentPostOffice: z
    .string("Present post office must be valid post office")
    .min(5, "Please select valid present post office"),
  presentPostalCode: z.coerce.number("Please select a valid post office"),

  preferredMailingAddress: z.enum(
    MailingAddress,
    "Please select either 'PERMANENT' or 'PRESENT' address as your preferred mailing address",
  ),
});

export const submitPersonalInfoZodSchema = z
  .object({
    nameBn: z
      .string()
      .trim()
      .min(3, "Please enter your name in Bengali")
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

    maritalStatus: z.enum(["SINGLE", "MARRIED", "DIVORCED"], {
      error: "Please select your marital status",
    }),

    spouseName: z
      .string("Please enter valid spouse name")
      .trim()
      .max(100, "Spouse name cannot exceed 100 characters")
      .optional()
      .default(""),

    gender: z.enum(["MALE", "FEMALE"], { error: "Please select your gender" }),

    religion: z.enum(
      ["ISLAM", "HINDUISM", "CHRISTIANITY", "BUDDHISM", "OTHERS"],
      { error: "Please select your religion" },
    ),

    email: z.email("Please enter a valid email address").trim(),

    profession: z.enum(["JOB", "BUSINESS"], {
      error: "Please select your profession",
    }),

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
      { error: "Please select your profession type" },
    ),

    organizationName: z
      .string()
      .trim()
      .min(1, "Please enter your organization or business name")
      .max(150, "Organization name cannot exceed 150 characters"),

    sourceOfFund: z
      .string()
      .trim()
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
        "Please enter a valid monthly income",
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
      { error: "Please select your nationality" },
    ),

    residentialStatus: z.enum(
      ["RESIDENT", "WORK_PERMIT", "TEMPORARY", "STUDENT_PERMIT"],
      { error: "Please select your residential status" },
    ),

    eTin: z
      .string()
      .trim()
      .max(20, "e-TIN cannot exceed 20 digits")
      .regex(/^\d*$/, "e-TIN must contain numbers only")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.maritalStatus === "MARRIED" && !data.spouseName.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["spouseName"],
        message: "Please enter your spouse's name",
      });
    }

    const validProfessionTypes = {
      JOB: ["GOVERNMENT_EMPLOYEE", "PRIVATE_EMPLOYEE", "SELF_EMPLOYED"],
      BUSINESS: [
        "SOLE_PROPRIETOR",
        "PARTNERSHIP",
        "LIMITED_COMPANY",
        "FREELANCER",
      ],
    } as const;

    if (
      !validProfessionTypes[data.profession].includes(
        data.professionType as never,
      )
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["professionType"],
        message: "Please select a valid profession type",
      });
    }
  });

export const submitAccountInfoZodSchema = z
  .object({
    services: z
      .array(z.enum(AccountServices))
      .min(1, "Please select at least one service"),

    debitCardName: z
      .string()
      .trim()
      .max(26, "Debit card name cannot exceed 26 characters")
      .optional(),

    usaCitizen: z.boolean("Please select your FATCA declaration"),

    beenInPublicFunctions: z.boolean(
      "Please select your engagement in prominent public functions",
    ),

    beenHighOfficial: z.boolean(
      "Please select your engagement in international organization",
    ),

    relativeInPublicFunctions: z.boolean(
      "Please select your connection in prominent public functions",
    ),

    relativeHighOfficial: z.boolean(
      "Please select your connection in international organization",
    ),
  })
  .superRefine((data, ctx) => {
    if (data.services.length > 0 && !data.debitCardName) {
      ctx.addIssue({
        code: "custom",
        path: ["debitCardName"],
        message: "Please enter your preferred name for the debit card",
      });
    }
  });

export const MAX_FILE_SIZE = 5;

export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE * 1024 * 1024;

export const MAX_ADDITIONAL_FILES = 5;

export const MAX_BIO_LENGTH = 1000;

export const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpg",
  "image/jpeg",
];

export function isAcceptedFileSize(fileSize: number) {
  return fileSize <= MAX_FILE_SIZE_BYTES;
}

export function isAcceptedFileType(fileType: string) {
  return ACCEPTED_FILE_TYPES.includes(fileType);
}

export const getCustomFileSchema = <T>(message: string) =>
  z.custom<T>(
    (value) =>
      value === null ||
      value === undefined ||
      (typeof value === "object" &&
        value !== null &&
        "size" in value &&
        "mimetype" in value &&
        isAcceptedFileSize(Number(value.size)) &&
        isAcceptedFileType(String(value.mimetype))),
    {
      message,
    },
  );

const ALLOWED_IMAGE_TYPES = [
  "image/jpg",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const imageSchema = z
  .custom<Express.Multer.File>(
    (file): file is Express.Multer.File =>
      file !== null &&
      typeof file === "object" &&
      "buffer" in file &&
      Buffer.isBuffer(file.buffer),
    {
      message: "Please upload a valid image",
    },
  )
  .refine(
    (file) => ALLOWED_IMAGE_TYPES.includes(file.mimetype),
    "Please select a JPG, JPEG, PNG, or WebP image",
  )
  .refine(
    (file) =>
      file.size > 0 && file.size <= MAX_FILE_SIZE_BYTES,
    `Image size must be greater than 0 and must not exceed ${MAX_FILE_SIZE} MB`,
  );

const unchangedSchema = z.preprocess(
  (value) => {
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
  },
  z.boolean({
    error: "Invalid image unchanged value",
  }),
);

export const submitNomineeInfoZodSchema = z
  .object({
    name: z.string().trim().min(5, "Name must be at least 5 characters").max(255),

    dateOfBirth: z.string().trim().min(1, "Date of birth is required"),

    relation: z.enum(NomineeRelations, {
      error: "Please select a valid nominee relation",
    }),

    documentType: z.enum(NomineeDocuments, {
      error: "Please select a valid document type",
    }),

    documentNumber: z.string().trim().min(1, "Document number is required"),

    nomineeImage: imageSchema.nullable().optional(),
    frontDocumentImage: imageSchema.nullable().optional(),
    backDocumentImage: imageSchema.nullable().optional(),

    nomineeImageUnchanged: unchangedSchema,
    frontDocumentImageUnchanged: unchangedSchema,
    backDocumentImageUnchanged: unchangedSchema,

    area: z.string().trim().min(3, "Area must be at least 3 characters").max(255),
    country: z.string().trim().min(1, "Country is required"),
    division: z.string().trim().min(1, "Division is required"),
    district: z.string().trim().min(1, "District is required"),
    postOffice: z.string().trim().min(1, "Post office is required"),
    postalCode: z.string().trim().min(1, "Postal code is required"),
  })
  .superRefine((data, ctx) => {
    const docNum = data.documentNumber;

    if (data.documentType === NomineeDocuments.NID) {
      if (!/^(?:\d{10}|\d{13})$/.test(docNum)) {
        ctx.addIssue({
          code: "custom",
          path: ["documentNumber"],
          message: "NID number must contain either 10 or 13 digits",
        });
      }
    } else if (data.documentType === NomineeDocuments.PASSPORT) {
      if (docNum.length !== 9) {
        ctx.addIssue({
          code: "custom",
          path: ["documentNumber"],
          message: "Passport number must contain 9 characters",
        });
      }
    }

    // A changed image must have a newly uploaded file.
    const imageFields = [
      {
        file: data.nomineeImage,
        unchanged: data.nomineeImageUnchanged,
        field: "nomineeImage",
      },
      {
        file: data.frontDocumentImage,
        unchanged: data.frontDocumentImageUnchanged,
        field: "frontDocumentImage",
      },
      {
        file: data.backDocumentImage,
        unchanged: data.backDocumentImageUnchanged,
        field: "backDocumentImage",
      },
    ] as const;

    for (const image of imageFields) {
      if (image.unchanged && image.file) {
        ctx.addIssue({
          code: "custom",
          path: [image.field],
          message: "An unchanged image must not be uploaded again",
        });
      }

      if (!image.unchanged && !image.file) {
        ctx.addIssue({
          code: "custom",
          path: [image.field],
          message: "Please upload a new image",
        });
      }
    }
  });

export type NomineeInformationPayload = z.infer<
  typeof submitNomineeInfoZodSchema
>;

export const submitSignatureZodSchema = z.object({
  signatureImage: getCustomFileSchema<File | null>(
    `Signature image must be a JPG, JPEG or PNG file under ${MAX_FILE_SIZE}MB`,
  ).refine(
    (value) =>
      typeof value === "object" && value !== null && "mimetype" in value,
    {
      message: "Signature image is required",
    },
  ),
});
