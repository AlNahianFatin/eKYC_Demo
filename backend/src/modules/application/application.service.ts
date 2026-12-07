import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import type {
  AccountInformationPayload,
  BangladeshNidMockResponse,
  ContactInformation,
  NidUploadRequest,
  NomineeInformationPayload,
  PersonalInformationPayload,
  SelectProduct,
} from "./application.interface";
import {
  BACK_SEARCH_ATTEMPTS,
  BACK_SIDE_ATTEMPTS,
  extractFields,
  NUMBER_ATTEMPTS,
  readCardSide,
  withOcrWorker,
} from "../../utils/ocrTextExtraction";
import { verifyNidWithGovernment } from "../../../services/government-api-client";
import { prisma } from "../../lib/prisma";
import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../../lib/cloudinary";
import config, { NodeEnvTypes } from "../../config";
import {
  downloadGovernmentPhoto,
  runFaceSdk,
  verifyLivenessProof,
} from "../../utils/faceVerification";
import { jwtUtils } from "../../utils/jwt";
import type { SignOptions } from "jsonwebtoken";
import crypto from "node:crypto";
import { CustomCode } from "../../utils/sendResponse";

const OTP_LENGTH = 6;

async function SubmitContactNumber(contactNumber: string) {
  contactNumber = contactNumber.trim();

  if (!contactNumber)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please enter a valid contact number to continue",
    );

  const randomOtp = Array.from({ length: OTP_LENGTH }, () =>
    crypto.randomInt(0, 10).toString(),
  ).join("");

  const application = await prisma.application.create({
    data: {
      contactNumber,
      temporaryOtp: {
        create: {
          otp: randomOtp,
        },
      },
    },
    include: {
      temporaryOtp: {
        select: { otp: true },
      },
    },
  });

  const jwtPayload = {
    applicationId: application.id,
    contactNumber,
  };

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as SignOptions,
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expires_in as SignOptions,
  );

  if (config.mock_project)
    return { accessToken, refreshToken, otp: application.temporaryOtp?.otp };

  return { accessToken, refreshToken };
}

async function VerifyContactNumber(applicationId: string, otp: string) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  if (!otp)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please provide the 6-digit OTP to verify your account",
    );

  const customer = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      temporaryOtp: {
        select: { otp: true },
      },
    },
  });

  if (!customer?.temporaryOtp?.otp)
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Provide contact number before verifying your account",
    );

  if (otp !== customer.temporaryOtp?.otp)
    throw new AppError(
      httpStatus.CONFLICT,
      "OTP does not match! Please recheck and reenter OTP",
    );

  await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: applicationId },
      data: { contactNumberVerified: true }
    });

    await tx.temporaryOtp.delete({
      where: { applicationId: applicationId },
    });
  });

  return;
}

async function resendOtp(applicationId: string) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const customer = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      temporaryOtp: {
        select: { otp: true },
      },
    },
  });

  if (!customer?.temporaryOtp?.otp)
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Provide contact number before verifying your account",
    );

  const randomOtp = Array.from({ length: OTP_LENGTH }, () =>
    crypto.randomInt(0, 10).toString(),
  ).join("");

  const result = await prisma.temporaryOtp.update({
    where: { applicationId },
    data: { otp: randomOtp },
  });

  if (config.mock_project) return { otp: result.otp };

  return null;
}

async function isKnownNid(nidNumber: string): Promise<boolean> {
  const record = await prisma.nidRecord.findUnique({
    where: { nationalId: nidNumber },
    select: { id: true },
  });

  return record !== null;
}

async function uploadNidImages(
  applicationId: string,
  payload: NidUploadRequest,
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const prevApplication = await prisma.application.findUnique({
    where: { id: applicationId },
    select: {
      contactNumber: true,
      nationalId: true,
      stepsCompleted: true,
      termsAccepted: true,
      account: true
    },
  });

  if (!prevApplication?.contactNumber) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  const { front, back } = await withOcrWorker(async (worker) => {
    const frontSide = await readCardSide(worker, payload.frontImage.buffer, {
      attempts: NUMBER_ATTEMPTS,
      findNumber: true,
      isKnownNid,
    });

    // The number is normally on the front. Only search the back for it when
    // the front did not give one.
    const searchBack = frontSide.nidNumber === null;

    const backSide = await readCardSide(worker, payload.backImage.buffer, {
      attempts: searchBack ? BACK_SEARCH_ATTEMPTS : BACK_SIDE_ATTEMPTS,
      findNumber: searchBack,
      isKnownNid,
    });

    return { front: frontSide, back: backSide };
  });

  const frontText = front.text;
  const backText = back.text;

  const ocrText = `--- FRONT ---\n${frontText}\n\n--- BACK ---\n${backText}`;

  const fields = extractFields(`${frontText}\n${backText}`);

  // Prefer the number that was verified while scanning over a re-parse.
  const nidNumber = front.nidNumber ?? back.nidNumber ?? fields.nidNumber;

  if (!nidNumber)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Could not scan your NID card. Please clean your camera and NID card and try again",
    );

  const otherApplications = await prisma.application.findMany({
    where: {
      nationalId: nidNumber,
      // id: { not: applicationId },
    },
    include: { account: true }
  });

  // 1. Find an incomplete application that should be resumed.
  const incompleteApplication = otherApplications.find(
    (item) => !item.termsAccepted && !item.account && item.stepsCompleted > 0,
  );

  if (incompleteApplication) {
    return {
      applicationId: incompleteApplication.id,
      stepsCompleted: incompleteApplication.stepsCompleted,
      customCode: CustomCode.RESUME_EXISTING_APPLICATION,
    };
  }

  // 2. Enforce the maximum of two applications per NID.
  if (otherApplications.length >= 2) {
    return {
      customCode: CustomCode.MAX_APPLICATIONS_REACHED,
    };
  }

  const account = await prisma.account.findFirst({
    where: { nationalId: nidNumber }
  });
  if (otherApplications.length === 1 && account) {
    return {
      customCode: CustomCode.MAX_LIMIT_REACHED,
    };
  }

  // 3. If an existing submitted application exists,
  // allow another application only after checking its product.
  if (otherApplications.some((item) => item.termsAccepted)) {
    return {
      customCode: CustomCode.SECOND_APPLICATION_REQUIRES_DIFFERENT_PRODUCT,
    };
  }

  const governmentResponse: BangladeshNidMockResponse =
    await verifyNidWithGovernment(nidNumber);
  // const governmentResponse = await governmentResponseService.getNidRecord(nidNumber);

  if (!governmentResponse)
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "NID record not found! You can not open an account with us",
    );

  const customer = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
  });

  if (!customer)
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Your account could not be found! Please start the account opening process from the beginning",
    );

  const nidFrontImageUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(
                new AppError(
                  httpStatus.INTERNAL_SERVER_ERROR,
                  "No result returned from Cloudinary",
                ),
              );
            }

            resolve(result);
          },
        )
        .end(payload.frontImage.buffer);
    },
  );

  const nidBackImageUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(
                new AppError(
                  httpStatus.INTERNAL_SERVER_ERROR,
                  "No result returned from Cloudinary",
                ),
              );
            }

            resolve(result);
          },
        )
        .end(payload.backImage.buffer);
    },
  );

  const presentAddress = `${governmentResponse.presentAddress?.house}, ${governmentResponse.presentAddress?.road}, ${governmentResponse.presentAddress?.postOffice}, ${governmentResponse.presentAddress?.district}`;
  const permanentAddress = `${governmentResponse.permanentAddress?.house}, ${governmentResponse.permanentAddress?.road}, ${governmentResponse.permanentAddress?.postOffice}, ${governmentResponse.permanentAddress?.district}`;

  const application = await prisma.application.update({
    where: { id: applicationId },
    data: {
      id: applicationId,
      nameEn: fields.nameEn ?? null,
      nameBn: fields.nameBn ?? null,
      dateOfBirth: fields.dateOfBirth ? new Date(fields.dateOfBirth) : null,

      fatherName: fields.fatherName ?? null,
      motherName: fields.motherName ?? null,

      photo: governmentResponse.photo,

      // presentHouse: governmentResponse.presentAddress?.house ?? null,
      // presentRoad: governmentResponse.presentAddress?.road ?? null,
      // presentPostOffice: governmentResponse.presentAddress?.postOffice ?? null,
      // presentDistrict: governmentResponse.presentAddress?.district ?? null,

      // permanentHouse: governmentResponse.permanentAddress?.house ?? null,
      // permanentRoad: governmentResponse.permanentAddress?.road ?? null,
      // permanentPostOffice:
      //   governmentResponse.permanentAddress?.postOffice ?? null,
      // permanentDistrict: governmentResponse.permanentAddress?.district ?? null,

      nidPresentAddress: presentAddress ?? null,
      nidPermanentAddress: permanentAddress ?? null,

      nidCountry: governmentResponse.country ?? "Bangladesh",

      frontNidImagePublicId: nidFrontImageUploadResult.public_id ?? null,
      frontNidImage: nidFrontImageUploadResult.secure_url ?? null,
      backNidImagePublicId: nidBackImageUploadResult.public_id ?? null,
      backNidImage: nidBackImageUploadResult.secure_url ?? null,
      ocrText,
      mockApiResponse: JSON.stringify(governmentResponse),
      nationalId: nidNumber,

      ...(prevApplication.stepsCompleted < 3 &&
        { stepsCompleted: 3 }
      )
    },
    select: {
      id: true,
      createdAt: true,
      termsAccepted: true,
      stepsCompleted: true
    },
  });

  if (config.node_env === NodeEnvTypes.DEVELOPMENT)
    console.log(
      "\nRecord: ",
      application,
      "\nocr: ",
      fields,
      "\nrawText:\n",
      ocrText,
      "\nMock response: ",
      governmentResponse,
    );

  return { ...application, customCode: undefined };
}

const MAX_SELFIE_BYTES = 3 * 1024 * 1024;

async function verifyFace(
  applicationId: string,
  selfie: Express.Multer.File,
  sessionToken: string,
  evidence: string,
) {
  verifyLivenessProof(sessionToken, evidence);

  if (!selfie?.buffer?.length || selfie.size > MAX_SELFIE_BYTES) {
    throw new AppError(httpStatus.BAD_REQUEST, "A valid selfie is required.");
  }

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    select: {
      contactNumber: true,
      contactNumberVerified: true,
      photo: true,
      nationalId: true,
      stepsCompleted: true
    },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  const governmentPhoto = await downloadGovernmentPhoto(application.photo);
  const comparison = await runFaceSdk(selfie.buffer, governmentPhoto);

  if (config.node_env === NodeEnvTypes.DEVELOPMENT)
    console.log(
      "\nComparison result: ",
      comparison,
      "\nSimilarity response: ",
      comparison.ok,
      "\nSimilarity: ",
      comparison.similarity,
    );

  if (!comparison.ok || typeof comparison.similarity !== "number") {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      comparison.reason || "The face images could not be compared.",
    );
  }

  const threshold = Number(config.face_match_threshold ?? 75);
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "FACE_MATCH_THRESHOLD must be a number between 0 and 100.",
    );
  }

  const matched = comparison.similarity >= threshold;
  if (!matched) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "Your selfie does not sufficiently match the photograph on your NID.",
    );
  }

  await prisma.application.update({
    where: { id: applicationId },
    data: {
      ...(application.stepsCompleted < 4) &&
      { stepsCompleted: 4 }
    }
  });

  // Selfie and downloaded reference image remain in memory/temp storage only;
  // neither image is persisted by this verification step.
  return {
    verified: true,
    matched: true,
    similarity: Math.round(comparison.similarity * 100) / 100,
    threshold,
    method: "open-source-face-recognition-sdk",
    reference: "government-nid-photo",
  };
}

async function addProduct(applicationId: string, payload: SelectProduct) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const {
    accountType,
    transactionPlan,
    ownershipType,
    branchId,
    currency,
    product,
  } = payload;

  if (!accountType)
    throw new AppError(httpStatus.BAD_REQUEST, "Please select an account type");

  if (!transactionPlan)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please select a transaction plan",
    );

  if (!ownershipType)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please select an ownership type",
    );

  if (!branchId)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please select your preferred branch",
    );

  if (!currency)
    throw new AppError(httpStatus.BAD_REQUEST, "Please select the currency");

  if (!product)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please select a product based on account type",
    );

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    select: {
      contactNumber: true,
      contactNumberVerified: true,
      photo: true,
      nationalId: true,
      accountType: true,
      product: true,
      parentId: true,
      stepsCompleted: true
    },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  const existingApplications = await prisma.application.findMany({
    where: {
      nationalId: application.nationalId,
      id: { not: applicationId },
      termsAccepted: true,
    },
    select: {
      accountType: true,
      product: true,
    },
  });

  const sameProductExists = existingApplications.some(
    (item) =>
      item.accountType === accountType &&
      item.product === product,
  );

  if (sameProductExists) {
    throw new AppError(
      httpStatus.CONFLICT,
      "You have already applied for this product using this NID. Please select a different product.",
    );
  }

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: {
      accountType,
      transactionPlan,
      ownershipType,
      branchId,
      currency,
      product,
      ...(application.stepsCompleted < 5) &&
      { stepsCompleted: 5 }
    },
  });

  return updatedApplication;
}

async function getAddresses(applicationId: string) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  return {
    nidPermanentAddress: application.nidPermanentAddress,
    nidPresentAddress: application.nidPresentAddress,
    nidCountry: application.nidCountry,
  };
}

async function addContactInformation(
  applicationId: string,
  payload: ContactInformation,
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const {
    permanentAddress,
    permanentCountry,
    permanentDivision,
    permanentDistrict,
    permanentSubDistrict,
    permanentPostOffice,
    permanentPostalCode,
    presentAddress,
    presentCountry,
    presentDivision,
    presentDistrict,
    presentSubDistrict,
    presentPostOffice,
    presentPostalCode,
    preferredMailingAddress,
  } = payload;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: {
      permanentAddress,
      permanentCountry,
      permanentDivision,
      permanentDistrict,
      permanentSubDistrict,
      permanentPostOffice,
      permanentPostalCode,
      presentAddress,
      presentCountry,
      presentDivision,
      presentDistrict,
      presentSubDistrict,
      presentPostOffice,
      presentPostalCode,
      mailingAddress: preferredMailingAddress,
      ...(application.stepsCompleted < 6 &&
        { stepsCompleted: 6 }
      )
    },
  });

  return updatedApplication;
}

async function getNidPersonalInformation(applicationId: string) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
    );
  }

  return {
    nidNameEn: application.nameEn,
    nidDateOfBirth: application.dateOfBirth,
    nidNumber: application.nationalId,
    contactNumber: application.contactNumber,
  };
}

async function submitPersonalInformation(
  applicationId: string,
  payload: PersonalInformationPayload,
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const {
    nameBn,
    fatherName,
    motherName,
    maritalStatus,
    spouseName,
    gender,
    religion,
    email,
    profession,
    professionType,
    organizationName,
    sourceOfFund,
    monthlyIncome,
    nationality,
    residentialStatus,
  } = payload;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
    );
  }

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: {
      nameBn,
      fatherName,
      motherName,
      maritalStatus,
      spouseName,
      gender,
      religion,
      email,
      profession,
      professionType,
      organizationName,
      sourceOfFund,
      monthlyIncome,
      nationality,
      residentialStatus,
      ...(application.stepsCompleted < 7 &&
        { stepsCompleted: 7 }
      )
    },
  });

  const jwtPayload = {
    applicationId: application.id,
    contactNumber: application.contactNumber,
    gender: payload.gender,
  };

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as SignOptions,
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expires_in as SignOptions,
  );

  return { accessToken, refreshToken, ...updatedApplication };
}

async function submitAccountInformation(
  applicationId: string,
  payload: AccountInformationPayload,
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const {
    services,
    debitCardName,
    usaCitizen,
    beenInPublicFunctions,
    beenHighOfficial,
    relativeInPublicFunctions,
    relativeHighOfficial,
  } = payload;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
    );
  }
  if (
    !application.nameBn ||
    !application.fatherName ||
    !application.motherName
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete personal information submission before submitting your account information",
    );
  }

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: {
      services,
      debitCardName,
      usaCitizen,
      beenInPublicFunctions,
      beenHighOfficial,
      relativeInPublicFunctions,
      relativeHighOfficial,
      ...(application.stepsCompleted < 8 &&
        { stepsCompleted: 8 }
      )
    },
  });

  return updatedApplication;
}

async function submitNomineeInformation(
  applicationId: string,
  nomineeImage: Express.Multer.File | null,
  frontImage: Express.Multer.File | null,
  backImage: Express.Multer.File | null,
  payload: NomineeInformationPayload,
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const {
    name,
    dateOfBirth,
    relation,
    documentType,
    nidNumber,

    area,
    country,
    division,
    district,
    postOffice,
    postalCode,
  } = payload;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
    );
  }

  if (
    !application.nameBn ||
    !application.fatherName ||
    !application.motherName
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete personal information submission before submitting your account information",
    );
  }

  if (!application.services || !application.debitCardName) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete account information submission before submitting your nominee information",
    );
  }

  const nomineeImageUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(
                new AppError(
                  httpStatus.INTERNAL_SERVER_ERROR,
                  "No result returned from Cloudinary",
                ),
              );
            }

            resolve(result);
          },
        )
        .end(nomineeImage?.buffer);
    },
  );

  const frontImageUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(
                new AppError(
                  httpStatus.INTERNAL_SERVER_ERROR,
                  "No result returned from Cloudinary",
                ),
              );
            }

            resolve(result);
          },
        )
        .end(frontImage?.buffer);
    },
  );

  const backImageUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(
                new AppError(
                  httpStatus.INTERNAL_SERVER_ERROR,
                  "No result returned from Cloudinary",
                ),
              );
            }

            resolve(result);
          },
        )
        .end(backImage?.buffer);
    },
  );

  const nominee = await prisma.$transaction(async (tx) => {
    const createdNominee = await tx.nominee.create({
      data: {
        name,
        dateOfBirth,
        relation,
        documentType,
        nidNumber,

        nomineeImage: nomineeImageUploadResult.secure_url,
        nomineeImagePublicId: nomineeImageUploadResult.public_id,
        frontNidImage: frontImageUploadResult.secure_url,
        frontNidImagePublicId: frontImageUploadResult.public_id,
        backNidImage: backImageUploadResult.secure_url,
        backNidImagePublicId: backImageUploadResult.public_id,

        area,
        country,
        division,
        district,
        postOffice,
        postalCode,

        application: {
          connect: { id: applicationId },
        },
      },
    });

    if (application.stepsCompleted < 9) {
      await tx.application.update({
        where: { id: applicationId },
        data: {
          stepsCompleted: 9,
        },
      });
    }

    return createdNominee;
  });

  return nominee;
}

async function submitSignature(
  applicationId: string,
  signatureImage: Express.Multer.File | null,
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const application = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
    include: {
      nominee: true,
    },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
    );
  }

  if (
    !application.nameBn ||
    !application.fatherName ||
    !application.motherName
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete personal information submission before submitting your account information",
    );
  }

  if (!application.services || !application.debitCardName) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete account information submission before submitting your nominee information",
    );
  }

  if (!application.nominee) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete nominee information submission before submitting your signature",
    );
  }

  const signatureImageUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(
                new AppError(
                  httpStatus.INTERNAL_SERVER_ERROR,
                  "No result returned from Cloudinary",
                ),
              );
            }

            resolve(result);
          },
        )
        .end(signatureImage?.buffer);
    },
  );

  const updatedApplication = await prisma.application.update({
    where: {
      id: applicationId,
    },
    data: {
      signatureImage: signatureImageUploadResult.secure_url ?? null,
      signatureImagePublicId: signatureImageUploadResult.public_id ?? null,
      ...(application.stepsCompleted < 10 &&
        { stepsCompleted: 10 }
      )
    },
  });

  return updatedApplication;
}

async function myApplicationData(applicationId: string) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const application = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
    include: {
      nominee: true,
      branch: true,
    },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
    );
  }

  if (
    !application.nameBn ||
    !application.fatherName ||
    !application.motherName
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete personal information submission before submitting your account information",
    );
  }

  if (!application.services || !application.debitCardName) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete account information submission before submitting your nominee information",
    );
  }

  if (!application.nominee) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete nominee information submission before submitting your signature",
    );
  }

  if (!application.signatureImage) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete signature submission before confirming your application",
    );
  }

  return application;
}

async function confirmMyApplication(
  applicationId: string,
  { termsAccepted }: { termsAccepted: boolean },
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const application = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
    include: {
      nominee: true,
      branch: true,
    },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
    );
  }

  if (
    !application?.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting your contact information",
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
    );
  }

  if (
    !application.nameBn ||
    !application.fatherName ||
    !application.motherName
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete personal information submission before submitting your account information",
    );
  }

  if (!application.services || !application.debitCardName) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete account information submission before submitting your nominee information",
    );
  }

  if (!application.nominee) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete nominee information submission before submitting your signature",
    );
  }

  if (!application.signatureImage) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete signature submission before confirming your application",
    );
  }

  if (!termsAccepted)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please read and accept all the terms and conditions first!",
    );

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: {
      termsAccepted: true,
      ...(application.stepsCompleted < 11 &&
        { stepsCompleted: 11 }
      )
    },
  });

  return updatedApplication;
}

async function continuePreviousApplication(
  applicationId: string,
  prevApplicationId: string
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
    );

  const application = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
  });

  if (!application)
    throw new AppError(httpStatus.NOT_FOUND, "Your application not found! Please restart your application");

  const jwtPayload = {
    applicationId: application.id,
    contactNumber: application?.contactNumber,
    gender: application?.gender,
  };

  if (applicationId !== prevApplicationId) {
    await prisma.application.delete({
      where: { id: prevApplicationId }
    });
  }

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as SignOptions,
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expires_in as SignOptions,
  );

  return { accessToken, refreshToken };
}

export const applicationService = {
  SubmitContactNumber,
  VerifyContactNumber,
  resendOtp,
  uploadNidImages,
  verifyFace,
  addProduct,
  getAddresses,
  addContactInformation,
  getNidPersonalInformation,
  submitPersonalInformation,
  submitAccountInformation,
  submitNomineeInformation,
  submitSignature,
  myApplicationData,
  confirmMyApplication,
  continuePreviousApplication
};
