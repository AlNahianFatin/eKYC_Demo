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
  UploadSignaturePayload,
} from "./application.interface";
import {
  BACK_SEARCH_ATTEMPTS,
  BACK_SIDE_ATTEMPTS,
  extractFields,
  mergeOcrText,
  NUMBER_ATTEMPTS,
  readCardSide,
  withOcrWorker,
} from "../../utils/ocrTextExtraction";
import { verifyNidWithGovernment } from "../../../services/government-api-client";
import { prisma } from "../../lib/prisma";
import type { UploadApiResponse } from "cloudinary";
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
import { deleteImage, uploadImage } from "../../utils/cloudinaryUpload";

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
      0,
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
      customer?.stepsCompleted,
    );

  if (otp !== customer.temporaryOtp?.otp)
    throw new AppError(
      httpStatus.CONFLICT,
      "OTP does not match! Please recheck and reenter OTP",
    );

  await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: applicationId },
      data: { contactNumberVerified: true },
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
      0,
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
      0,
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

// async function uploadNidImages(
//   applicationId: string,
//   contactNumber: string,
//   payload: NidUploadRequest,
// ) {
//   if (!applicationId) {
//     throw new AppError(
//       httpStatus.FORBIDDEN,
//       "Please complete the account opening process step by step",
//       0,
//     );
//   }

//   let customCode: CustomCode | undefined;

//   const { frontImage, backImage, frontImageUnchanged, backImageUnchanged } =
//     payload;

//   const frontChanged = Boolean(frontImage);
//   const backChanged = Boolean(backImage);

//   // -------------------------------------------------------
//   // 1. VALIDATE THE REQUEST
//   // -------------------------------------------------------

//   if (frontChanged && frontImageUnchanged) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "The front NID image cannot be both uploaded and marked unchanged",
//     );
//   }

//   if (backChanged && backImageUnchanged) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "The back NID image cannot be both uploaded and marked unchanged",
//     );
//   }

//   if (!frontChanged && !frontImageUnchanged) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "The front side of your NID card is required",
//     );
//   }

//   if (!backChanged && !backImageUnchanged) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "The back side of your NID card is required",
//     );
//   }

//   // -------------------------------------------------------
//   // 2. FETCH THE CURRENT APPLICATION
//   // -------------------------------------------------------

//   const prevApplication = await prisma.application.findUnique({
//     where: {
//       id: applicationId,
//     },
//     select: {
//       id: true,
//       contactNumber: true,
//       nationalId: true,
//       stepsCompleted: true,
//       termsAccepted: true,

//       nameEn: true,
//       nameBn: true,
//       dateOfBirth: true,
//       fatherName: true,
//       motherName: true,
//       photo: true,

//       nidPresentAddress: true,
//       nidPermanentAddress: true,
//       nidCountry: true,

//       frontNidImage: true,
//       frontNidImagePublicId: true,

//       backNidImage: true,
//       backNidImagePublicId: true,

//       ocrText: true,
//       mockApiResponse: true,
//     },
//   });

//   const prevAccount = await prisma.account.findFirst({
//     where: {
//       nationalId: prevApplication?.nationalId ?? undefined,
//     },
//     select: {
//       id: true,
//       contactNumber: true,
//       nationalId: true,
//       // stepsCompleted: true,
//       termsAccepted: true,

//       nameEn: true,
//       nameBn: true,
//       dateOfBirth: true,
//       fatherName: true,
//       motherName: true,
//       photo: true,

//       nidPresentAddress: true,
//       nidPermanentAddress: true,
//       nidCountry: true,

//       frontNidImage: true,
//       frontNidImagePublicId: true,

//       backNidImage: true,
//       backNidImagePublicId: true,

//       ocrText: true,
//       mockApiResponse: true,
//     },
//   });

//   if (!prevApplication) {
//     throw new AppError(
//       httpStatus.NOT_FOUND,
//       "Your account could not be found! Please restart the account opening process from the beginning",
//       0,
//     );
//   }

//   if (!prevApplication.contactNumber) {
//     throw new AppError(
//       httpStatus.CONFLICT,
//       "Complete contact number verification before uploading your NID image",
//       prevApplication.stepsCompleted,
//     );
//   }

//   // -------------------------------------------------------
//   // 3. FIND PREVIOUSLY SAVED NID DATA USING CONTACT NUMBER
//   // -------------------------------------------------------

//   const previousContactNumber = contactNumber || prevApplication.contactNumber || prevAccount?.contactNumber;

//   const prevApplicationNidImages = await prisma.application.findFirst({
//     where: {
//       id: {
//         not: applicationId,
//       },
//       contactNumber: previousContactNumber,
//       OR: [
//         {
//           frontNidImage: {
//             not: null,
//           },
//         },
//         {
//           backNidImage: {
//             not: null,
//           },
//         },
//       ],
//     },
//     orderBy: {
//       createdAt: "desc",
//     },
//     select: {
//       id: true,

//       nameEn: true,
//       nameBn: true,
//       dateOfBirth: true,
//       fatherName: true,
//       motherName: true,
//       photo: true,

//       nidPresentAddress: true,
//       nidPermanentAddress: true,
//       nidCountry: true,

//       nationalId: true,

//       frontNidImage: true,
//       frontNidImagePublicId: true,

//       backNidImage: true,
//       backNidImagePublicId: true,

//       ocrText: true,
//       mockApiResponse: true,
//     },
//   });

//   const prevAccountNidImages = await prisma.account.findFirst({
//     where: {
//       ...(prevAccount?.id && {
//         id: {
//           not: prevAccount.id,
//         },
//       }),
//       contactNumber: previousContactNumber,
//       OR: [
//         {
//           frontNidImage: {
//             not: undefined,
//           },
//         },
//         {
//           backNidImage: {
//             not: undefined,
//           },
//         },
//       ],
//     },
//     orderBy: {
//       createdAt: "desc",
//     },
//     select: {
//       id: true,
//       nameEn: true,
//       nameBn: true,
//       dateOfBirth: true,
//       fatherName: true,
//       motherName: true,
//       photo: true,
//       nidPresentAddress: true,
//       nidPermanentAddress: true,
//       nidCountry: true,
//       nationalId: true,
//       frontNidImage: true,
//       frontNidImagePublicId: true,
//       backNidImage: true,
//       backNidImagePublicId: true,
//       ocrText: true,
//       mockApiResponse: true,
//     },
//   });

//   // -------------------------------------------------------
//   // 4. RESOLVE THE SAVED IMAGE REFERENCES
//   // -------------------------------------------------------

//   // Prefer images already saved in the current application.
//   // Otherwise, reuse the images from the previous application.

//   const savedFrontImage = prevApplication.frontNidImage
//     ? {
//       url: prevApplication.frontNidImage,
//       publicId: prevApplication.frontNidImagePublicId,
//     }
//     : prevAccount?.frontNidImage
//       ? {
//         url: prevAccount.frontNidImage,
//         publicId: prevAccount.frontNidImagePublicId,
//       }
//       : {
//         url: prevApplicationNidImages?.frontNidImage ? prevApplicationNidImages?.frontNidImage : prevAccountNidImages?.frontNidImage ? prevAccountNidImages.frontNidImage : null,
//         publicId: prevApplicationNidImages?.frontNidImagePublicId ? prevApplicationNidImages?.frontNidImagePublicId : prevAccountNidImages?.frontNidImagePublicId ? prevAccountNidImages?.frontNidImagePublicId : null,
//       };

//   const savedBackImage = prevApplication.backNidImage
//     ? {
//       url: prevApplication.backNidImage,
//       publicId: prevApplication.backNidImagePublicId,
//     }
//     : prevAccount?.backNidImage
//       ? {
//         url: prevAccount.backNidImage,
//         publicId: prevAccount.backNidImagePublicId,
//       }
//       : {
//         url: prevApplicationNidImages?.backNidImage ? prevApplicationNidImages?.backNidImage : prevAccountNidImages?.backNidImage ? prevAccountNidImages.backNidImage : null,
//         publicId: prevApplicationNidImages?.backNidImagePublicId ? prevApplicationNidImages?.backNidImagePublicId : prevAccountNidImages?.backNidImagePublicId ? prevAccountNidImages?.backNidImagePublicId : null,
//       };

//   // Validate unchanged images.
//   if (
//     frontImageUnchanged &&
//     (!savedFrontImage.url || !savedFrontImage.publicId)
//   ) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "The saved front NID image could not be found. Please upload it again",
//       prevApplication.stepsCompleted,
//     );
//   }

//   if (backImageUnchanged && (!savedBackImage.url || !savedBackImage.publicId)) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "The saved back NID image could not be found. Please upload it again",
//       prevApplication.stepsCompleted,
//     );
//   }

//   // -------------------------------------------------------
//   // 5. OCR ONLY THE CHANGED IMAGE SIDES
//   // -------------------------------------------------------

//   let frontResult: Awaited<ReturnType<typeof readCardSide>> | null = null;

//   let backResult: Awaited<ReturnType<typeof readCardSide>> | null = null;

//   if (frontImage || backImage) {
//     const results = await withOcrWorker(async (worker) => {
//       let front: Awaited<ReturnType<typeof readCardSide>> | null = null;

//       let back: Awaited<ReturnType<typeof readCardSide>> | null = null;

//       if (frontImage) {
//         front = await readCardSide(worker, frontImage.buffer, {
//           attempts: NUMBER_ATTEMPTS,
//           findNumber: true,
//           isKnownNid,
//         });
//       }

//       if (backImage) {
//         // If the front was uploaded, search the back for an NID
//         // only when the front OCR could not identify one.
//         //
//         // If the front was not uploaded, use the existing NID
//         // number when available.

//         const existingNidNumber =
//           prevApplication.nationalId ?? prevApplicationNidImages?.nationalId ?? prevAccount?.nationalId ?? prevAccountNidImages?.nationalId;

//         const shouldSearchBackForNumber = frontImage
//           ? !front?.nidNumber
//           : !existingNidNumber;

//         back = await readCardSide(worker, backImage.buffer, {
//           attempts: shouldSearchBackForNumber
//             ? BACK_SEARCH_ATTEMPTS
//             : BACK_SIDE_ATTEMPTS,
//           findNumber: shouldSearchBackForNumber,
//           isKnownNid,
//         });
//       }

//       return {
//         front,
//         back,
//       };
//     });

//     frontResult = results.front;
//     backResult = results.back;
//   }

//   const frontText = frontResult?.text;
//   const backText = backResult?.text;

//   const changedOcrText = [frontText, backText]
//     .filter((value): value is string => Boolean(value))
//     .join("\n");

//   const fields = changedOcrText
//     ? extractFields(changedOcrText, {
//       requireNidNumber: false,
//     })
//     : null;

//   // -------------------------------------------------------
//   // 6. RESOLVE THE NID NUMBER
//   // -------------------------------------------------------

//   // Every newly uploaded image gets the highest precedence.
//   // The front image is checked first, followed by the back image.
//   //
//   // If neither changed image contains an NID number, use the
//   // current application, followed by the previous application.

//   const nidNumber =
//     frontResult?.nidNumber ??
//     backResult?.nidNumber ??
//     fields?.nidNumber ??
//     prevApplication.nationalId ??
//     prevApplicationNidImages?.nationalId ??
//     prevAccount?.nationalId ??
//     prevAccountNidImages?.nationalId;

//   if (!nidNumber) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "Could not identify your NID number. Please upload a clearer NID image",
//       prevApplication.stepsCompleted,
//     );
//   }

//   // -------------------------------------------------------
//   // 7. CHECK ALL APPLICATIONS ASSOCIATED WITH THIS NID
//   // -------------------------------------------------------

//   // Do not filter by contactNumber here.
//   //
//   // A user may have changed their contact number or may be
//   // applying with another number. The NID is the identity
//   // reference for finding a resumable application.

//   const applicationsWithSameNid = await prisma.application.findMany({
//     where: {
//       nationalId: nidNumber,
//     },
//     include: {
//       parentAccount: true,
//     },
//     orderBy: {
//       createdAt: "desc",
//     },
//   });

//   // Find an incomplete application that can be resumed.
//   //
//   // This includes the current application as well as
//   // applications created with another contact number.

//   const resumableApplication = applicationsWithSameNid.find(
//     (application) =>
//       !application.termsAccepted &&
//       !application.parentAccount &&
//       // application.id !== applicationId &&
//       application.stepsCompleted >= 3 &&
//       application.stepsCompleted < 11,
//   );

//   if (resumableApplication) {
//     return {
//       applicationId: resumableApplication.id,
//       stepsCompleted: resumableApplication.stepsCompleted,
//       customCode: CustomCode.RESUME_EXISTING_APPLICATION,
//     };
//   }

//   // Exclude the current application when calculating
//   // restrictions for additional applications.

//   const otherApplications = applicationsWithSameNid.filter(
//     (application) =>
//       application.id !== applicationId && !application.parentAccount,
//   );

//   if (otherApplications.length >= 2) {
//     return {
//       customCode: CustomCode.MAX_APPLICATIONS_REACHED,
//     };
//   }

//   const account = await prisma.account.findFirst({
//     where: {
//       nationalId: nidNumber,
//     },
//   });

//   if (otherApplications.length === 1 && account) {
//     return {
//       customCode: CustomCode.MAX_LIMIT_REACHED,
//     };
//   }

//   if (otherApplications.some((item) => item.termsAccepted)) {
//     customCode = CustomCode.SECOND_APPLICATION_REQUIRES_DIFFERENT_PRODUCT;
//   }

//   // -------------------------------------------------------
//   // 8. NO IMAGE CHANGED: COPY SAVED NID DATA
//   // -------------------------------------------------------

//   if (!frontChanged && !backChanged) {
//     const source = prevApplicationNidImages;

//     const application = await prisma.application.update({
//       where: {
//         id: applicationId,
//       },
//       data: {
//         // Preserve current values when they already exist.
//         nameEn: prevApplication.nameEn ?? prevAccount?.nameEn ?? source?.nameEn ?? null,

//         nameBn: prevApplication.nameBn ?? prevAccount?.nameBn ?? source?.nameBn ?? null,

//         dateOfBirth: prevApplication.dateOfBirth ?? prevAccount?.dateOfBirth ?? source?.dateOfBirth ?? null,

//         fatherName: prevApplication.fatherName ?? prevAccount?.fatherName ?? source?.fatherName ?? null,

//         motherName: prevApplication.motherName ?? prevAccount?.motherName ?? source?.motherName ?? null,

//         photo: prevApplication.photo ?? prevAccount?.photo ?? source?.photo ?? null,

//         nidPresentAddress:
//           prevApplication.nidPresentAddress ??
//           prevAccount?.nidPresentAddress ??
//           source?.nidPresentAddress ??
//           null,

//         nidPermanentAddress:
//           prevApplication.nidPermanentAddress ??
//           prevAccount?.nidPermanentAddress ??
//           source?.nidPermanentAddress ??
//           null,

//         nidCountry:
//           prevApplication.nidCountry ?? prevAccount?.nidCountry ?? source?.nidCountry ?? "Bangladesh",

//         nationalId: nidNumber,

//         ...(frontImageUnchanged && {
//           frontNidImage: savedFrontImage.url,
//           frontNidImagePublicId: savedFrontImage.publicId,
//         }),

//         ...(backImageUnchanged && {
//           backNidImage: savedBackImage.url,
//           backNidImagePublicId: savedBackImage.publicId,
//         }),

//         ocrText: prevApplication.ocrText ?? prevAccount?.ocrText ?? source?.ocrText ?? null,

//         mockApiResponse:
//           prevApplication.mockApiResponse ?? prevAccount?.mockApiResponse ?? source?.mockApiResponse ?? null,

//         parentId: prevAccount?.id,

//         ...(prevApplication.stepsCompleted < 3 && {
//           stepsCompleted: 3,
//         }),
//       },
//       select: {
//         id: true,
//         stepsCompleted: true,
//         termsAccepted: true,
//       },
//     });

//     return {
//       ...application,
//       customCode,
//     };
//   }

//   // -------------------------------------------------------
//   // 9. VERIFY THE IDENTIFIED NID
//   // -------------------------------------------------------

//   const governmentResponse: BangladeshNidMockResponse =
//     await verifyNidWithGovernment(nidNumber);

//   if (!governmentResponse) {
//     throw new AppError(
//       httpStatus.NOT_ACCEPTABLE,
//       "NID record not found! You can not open an account with us",
//       0,
//     );
//   }

//   // -------------------------------------------------------
//   // 10. UPLOAD ONLY THE CHANGED IMAGES
//   // -------------------------------------------------------

//   const uploadedAssets: UploadApiResponse[] = [];

//   let frontUploadResult: UploadApiResponse | null = null;
//   let backUploadResult: UploadApiResponse | null = null;

//   try {
//     if (frontImage) {
//       frontUploadResult = await uploadImage(frontImage.buffer);
//       uploadedAssets.push(frontUploadResult);
//     }

//     if (backImage) {
//       backUploadResult = await uploadImage(backImage.buffer);
//       uploadedAssets.push(backUploadResult);
//     }

//     // -----------------------------------------------------
//     // 11. PREPARE DATABASE UPDATE
//     // -----------------------------------------------------

//     const presentAddress = [
//       governmentResponse.presentAddress?.house,
//       governmentResponse.presentAddress?.road,
//       governmentResponse.presentAddress?.postOffice,
//       governmentResponse.presentAddress?.district,
//     ]
//       .filter(Boolean)
//       .join(", ");

//     const permanentAddress = [
//       governmentResponse.permanentAddress?.house,
//       governmentResponse.permanentAddress?.road,
//       governmentResponse.permanentAddress?.postOffice,
//       governmentResponse.permanentAddress?.district,
//     ]
//       .filter(Boolean)
//       .join(", ");

//     const mergedOcrText = mergeOcrText(
//       prevApplication.ocrText ?? prevApplicationNidImages?.ocrText ?? null,
//       {
//         ...(frontText !== undefined && {
//           frontText,
//         }),
//         ...(backText !== undefined && {
//           backText,
//         }),
//       },
//     );

//     const dateOfBirth = fields?.dateOfBirth
//       ? new Date(fields.dateOfBirth)
//       : null;

//     const validDateOfBirth =
//       dateOfBirth && !Number.isNaN(dateOfBirth.getTime()) ? dateOfBirth : null;

//     const updateData = {
//       // Update fields extracted from changed images.
//       ...(fields?.nameEn && {
//         nameEn: fields.nameEn,
//       }),

//       ...(fields?.nameBn && {
//         nameBn: fields.nameBn,
//       }),

//       ...(validDateOfBirth && {
//         dateOfBirth: validDateOfBirth,
//       }),

//       ...(fields?.fatherName && {
//         fatherName: fields.fatherName,
//       }),

//       ...(fields?.motherName && {
//         motherName: fields.motherName,
//       }),

//       photo: governmentResponse.photo,

//       nidPresentAddress: presentAddress || null,

//       nidPermanentAddress: permanentAddress || null,

//       nidCountry: governmentResponse.country ?? "Bangladesh",

//       nationalId: nidNumber,

//       ocrText: mergedOcrText,

//       mockApiResponse: JSON.stringify(governmentResponse),

//       // Reuse unchanged image references when necessary.
//       ...(frontImageUnchanged && {
//         frontNidImage: savedFrontImage.url,
//         frontNidImagePublicId: savedFrontImage.publicId,
//       }),

//       ...(backImageUnchanged && {
//         backNidImage: savedBackImage.url,
//         backNidImagePublicId: savedBackImage.publicId,
//       }),

//       // Replace only changed image references.
//       ...(frontUploadResult && {
//         frontNidImage: frontUploadResult.secure_url,
//         frontNidImagePublicId: frontUploadResult.public_id,
//       }),

//       ...(backUploadResult && {
//         backNidImage: backUploadResult.secure_url,
//         backNidImagePublicId: backUploadResult.public_id,
//       }),

//       ...(prevApplication.stepsCompleted < 3 && {
//         stepsCompleted: 3,
//       }),
//     };

//     // -----------------------------------------------------
//     // 12. UPDATE THE CURRENT APPLICATION
//     // -----------------------------------------------------

//     const application = await prisma.application.update({
//       where: {
//         id: applicationId,
//       },
//       data: updateData,
//       select: {
//         id: true,
//         createdAt: true,
//         termsAccepted: true,
//         stepsCompleted: true,
//       },
//     });

//     // -----------------------------------------------------
//     // 13. DELETE ONLY REPLACED CURRENT APPLICATION ASSETS
//     // -----------------------------------------------------

//     const oldAssetsToDelete: string[] = [];

//     if (frontUploadResult && prevApplication.frontNidImagePublicId) {
//       oldAssetsToDelete.push(prevApplication.frontNidImagePublicId);
//     }

//     if (backUploadResult && prevApplication.backNidImagePublicId) {
//       oldAssetsToDelete.push(prevApplication.backNidImagePublicId);
//     }

//     // Do not delete assets belonging to the source application.
//     // They may still be referenced by that application.

//     for (const publicId of oldAssetsToDelete) {
//       try {
//         await deleteImage(publicId);
//       } catch (error) {
//         console.error(
//           `Failed to delete previous Cloudinary image (${publicId}):`,
//           error,
//         );
//       }
//     }

//     // -----------------------------------------------------
//     // 14. DEVELOPMENT LOGGING
//     // -----------------------------------------------------

//     if (config.node_env === NodeEnvTypes.DEVELOPMENT) {
//       console.log(
//         "\nUpdated application:",
//         application,
//         "\nChanged sides:",
//         {
//           front: frontChanged,
//           back: backChanged,
//         },
//         "\nIdentified NID:",
//         nidNumber,
//         "\nExtracted fields:",
//         fields,
//         "\nGovernment response:",
//         governmentResponse,
//       );
//     }

//     return {
//       ...application,
//       customCode,
//     };
//   } catch (error) {
//     // Clean up newly uploaded Cloudinary assets if the
//     // upload/database operation fails.

//     for (const asset of uploadedAssets) {
//       try {
//         await deleteImage(asset.public_id);
//       } catch (cleanupError) {
//         console.error(
//           `Failed to clean up newly uploaded Cloudinary image (${asset.public_id}):`,
//           cleanupError,
//         );
//       }
//     }

//     throw error;
//   }
// }

async function uploadNidImages(
  applicationId: string,
  contactNumber: string,
  payload: NidUploadRequest,
) {
  if (!applicationId) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
    );
  }

  let customCode: CustomCode | undefined;

  const { frontImage, backImage, frontImageUnchanged, backImageUnchanged } =
    payload;

  const frontChanged = Boolean(frontImage);
  const backChanged = Boolean(backImage);

  // -------------------------------------------------------
  // 1. VALIDATE THE REQUEST
  // -------------------------------------------------------

  if (frontChanged && frontImageUnchanged) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "The front NID image cannot be both uploaded and marked unchanged",
    );
  }

  if (backChanged && backImageUnchanged) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "The back NID image cannot be both uploaded and marked unchanged",
    );
  }

  if (!frontChanged && !frontImageUnchanged) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "The front side of your NID card is required",
    );
  }

  if (!backChanged && !backImageUnchanged) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "The back side of your NID card is required",
    );
  }

  // -------------------------------------------------------
  // 2. FETCH THE CURRENT APPLICATION
  // -------------------------------------------------------

  const prevApplication = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
    select: {
      id: true,
      contactNumber: true,
      nationalId: true,
      stepsCompleted: true,
      termsAccepted: true,

      nameEn: true,
      nameBn: true,
      dateOfBirth: true,
      fatherName: true,
      motherName: true,
      photo: true,

      nidPresentAddress: true,
      nidPermanentAddress: true,
      nidCountry: true,

      frontNidImage: true,
      frontNidImagePublicId: true,

      backNidImage: true,
      backNidImagePublicId: true,

      ocrText: true,
      mockApiResponse: true,
    },
  });

  const prevAccount = await prisma.account.findFirst({
    where: {
      nationalId: prevApplication?.nationalId ?? undefined,
    },
    select: {
      id: true,
      contactNumber: true,
      nationalId: true,
      termsAccepted: true,

      nameEn: true,
      nameBn: true,
      dateOfBirth: true,
      fatherName: true,
      motherName: true,
      photo: true,

      nidPresentAddress: true,
      nidPermanentAddress: true,
      nidCountry: true,

      frontNidImage: true,
      frontNidImagePublicId: true,

      backNidImage: true,
      backNidImagePublicId: true,

      ocrText: true,
      mockApiResponse: true,
    },
  });

  if (!prevApplication) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Your account could not be found! Please restart the account opening process from the beginning",
      0,
    );
  }

  if (!prevApplication.contactNumber) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      prevApplication.stepsCompleted,
    );
  }

  // -------------------------------------------------------
  // 3. FIND PREVIOUSLY SAVED NID DATA USING CONTACT NUMBER
  // -------------------------------------------------------

  const previousContactNumber =
    contactNumber ||
    prevApplication.contactNumber ||
    prevAccount?.contactNumber;

  const prevApplicationNidImages = await prisma.application.findFirst({
    where: {
      id: {
        not: applicationId,
      },
      contactNumber: previousContactNumber,
      OR: [
        {
          frontNidImage: {
            not: null,
          },
        },
        {
          backNidImage: {
            not: null,
          },
        },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,

      nameEn: true,
      nameBn: true,
      dateOfBirth: true,
      fatherName: true,
      motherName: true,
      photo: true,

      nidPresentAddress: true,
      nidPermanentAddress: true,
      nidCountry: true,

      nationalId: true,

      frontNidImage: true,
      frontNidImagePublicId: true,

      backNidImage: true,
      backNidImagePublicId: true,

      ocrText: true,
      mockApiResponse: true,
    },
  });

  const prevAccountNidImages = await prisma.account.findFirst({
    where: {
      ...(prevAccount?.id && {
        id: {
          not: prevAccount.id,
        },
      }),
      contactNumber: previousContactNumber,
      OR: [
        {
          frontNidImage: {
            not: undefined,
          },
        },
        {
          backNidImage: {
            not: undefined,
          },
        },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      nameEn: true,
      nameBn: true,
      dateOfBirth: true,
      fatherName: true,
      motherName: true,
      photo: true,
      nidPresentAddress: true,
      nidPermanentAddress: true,
      nidCountry: true,
      nationalId: true,
      frontNidImage: true,
      frontNidImagePublicId: true,
      backNidImage: true,
      backNidImagePublicId: true,
      ocrText: true,
      mockApiResponse: true,
    },
  });

  // -------------------------------------------------------
  // 4. RESOLVE THE SAVED IMAGE REFERENCES
  // -------------------------------------------------------

  // Prefer images already saved in the current application.
  // Otherwise, reuse the images from the previous application.

  const savedFrontImage = prevApplication.frontNidImage
    ? {
      url: prevApplication.frontNidImage,
      publicId: prevApplication.frontNidImagePublicId,
    }
    : prevAccount?.frontNidImage
      ? {
        url: prevAccount.frontNidImage,
        publicId: prevAccount.frontNidImagePublicId,
      }
      : {
        url: prevApplicationNidImages?.frontNidImage
          ? prevApplicationNidImages?.frontNidImage
          : prevAccountNidImages?.frontNidImage
            ? prevAccountNidImages.frontNidImage
            : null,
        publicId: prevApplicationNidImages?.frontNidImagePublicId
          ? prevApplicationNidImages?.frontNidImagePublicId
          : prevAccountNidImages?.frontNidImagePublicId
            ? prevAccountNidImages.frontNidImagePublicId
            : null,
      };

  const savedBackImage = prevApplication.backNidImage
    ? {
      url: prevApplication.backNidImage,
      publicId: prevApplication.backNidImagePublicId,
    }
    : prevAccount?.backNidImage
      ? {
        url: prevAccount.backNidImage,
        publicId: prevAccount.backNidImagePublicId,
      }
      : {
        url: prevApplicationNidImages?.backNidImage
          ? prevApplicationNidImages?.backNidImage
          : prevAccountNidImages?.backNidImage
            ? prevAccountNidImages.backNidImage
            : null,
        publicId: prevApplicationNidImages?.backNidImagePublicId
          ? prevApplicationNidImages?.backNidImagePublicId
          : prevAccountNidImages?.backNidImagePublicId
            ? prevAccountNidImages.backNidImagePublicId
            : null,
      };

  // Validate unchanged images.
  if (
    frontImageUnchanged &&
    (!savedFrontImage.url || !savedFrontImage.publicId)
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "The saved front NID image could not be found. Please upload it again",
      prevApplication.stepsCompleted,
    );
  }

  if (backImageUnchanged && (!savedBackImage.url || !savedBackImage.publicId)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "The saved back NID image could not be found. Please upload it again",
      prevApplication.stepsCompleted,
    );
  }

  // -------------------------------------------------------
  // 5. OCR ONLY THE CHANGED IMAGE SIDES
  // -------------------------------------------------------

  let frontResult: Awaited<ReturnType<typeof readCardSide>> | null = null;

  let backResult: Awaited<ReturnType<typeof readCardSide>> | null = null;

  if (frontImage || backImage) {
    const results = await withOcrWorker(async (worker) => {
      let front: Awaited<ReturnType<typeof readCardSide>> | null = null;

      let back: Awaited<ReturnType<typeof readCardSide>> | null = null;

      if (frontImage) {
        front = await readCardSide(worker, frontImage.buffer, {
          attempts: NUMBER_ATTEMPTS,
          findNumber: true,
          isKnownNid,
        });
      }

      if (backImage) {
        // If the front was uploaded, search the back for an NID
        // only when the front OCR could not identify one.
        //
        // If the front was not uploaded, use the existing NID
        // number when available.

        const existingNidNumber =
          prevApplication.nationalId ??
          prevApplicationNidImages?.nationalId ??
          prevAccount?.nationalId ??
          prevAccountNidImages?.nationalId;

        const shouldSearchBackForNumber = frontImage
          ? !front?.nidNumber
          : !existingNidNumber;

        back = await readCardSide(worker, backImage.buffer, {
          attempts: shouldSearchBackForNumber
            ? BACK_SEARCH_ATTEMPTS
            : BACK_SIDE_ATTEMPTS,
          findNumber: shouldSearchBackForNumber,
          isKnownNid,
        });
      }

      return {
        front,
        back,
      };
    });

    frontResult = results.front;
    backResult = results.back;
  }

  const frontText = frontResult?.text;
  const backText = backResult?.text;

  const changedOcrText = [frontText, backText]
    .filter((value): value is string => Boolean(value))
    .join("\n");

  const fields = changedOcrText
    ? extractFields(changedOcrText, {
      requireNidNumber: false,
    })
    : null;

  // -------------------------------------------------------
  // 6. RESOLVE THE NID NUMBER
  // -------------------------------------------------------

  // Every newly uploaded image gets the highest precedence.
  // The front image is checked first, followed by the back image.
  //
  // If neither changed image contains an NID number, use the
  // current application, followed by the previous application.

  const nidNumber =
    frontResult?.nidNumber ??
    backResult?.nidNumber ??
    fields?.nidNumber ??
    prevApplication.nationalId ??
    prevApplicationNidImages?.nationalId ??
    prevAccount?.nationalId ??
    prevAccountNidImages?.nationalId;

  if (!nidNumber) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Could not identify your NID number. Please upload a clearer NID image",
      prevApplication.stepsCompleted,
    );
  }

  // -------------------------------------------------------
  // 7. CHECK ALL APPLICATIONS AND ACCOUNTS ASSOCIATED WITH THIS NID
  // -------------------------------------------------------

  // Fetch every account associated with the identified NID.
  // Do not use findFirst(), because multiple account records
  // must be detected and counted.

  const accountsWithSameNid = await prisma.account.findMany({
    where: {
      nationalId: nidNumber,
    },
    select: {
      id: true,
      nationalId: true,
      termsAccepted: true,
    },
  });

  if (accountsWithSameNid.length >= 2) {
    return {
      customCode: CustomCode.MAX_ACCOUNTS_REACHED,
    };
  }

  // Search applications by NID and by their account relation.
  // The parentId condition catches linked applications even
  // if their nationalId field is missing or inconsistent.

  const applicationsWithSameNid = await prisma.application.findMany({
    where: {
      OR: [
        {
          nationalId: nidNumber,
        },
        ...(accountsWithSameNid.length > 0
          ? [
            {
              parentId: {
                in: accountsWithSameNid.map((account) => account.id),
              },
            },
          ]
          : []),
      ],
    },
    include: {
      parentAccount: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Exclude the current application.
  // It is already the application being processed.

  const otherApplications = applicationsWithSameNid.filter(
    (application) => application.id !== applicationId,
  );

  // -------------------------------------------------------
  // 7.1 RESUME AN EXISTING INCOMPLETE APPLICATION
  // -------------------------------------------------------

  // Resume incomplete applications regardless of whether:
  // - termsAccepted is true or false;
  // - parentId is populated;
  // - parentAccount exists.

  const resumableCurrentApplication = prevApplication.stepsCompleted >= 3 && prevApplication.stepsCompleted < 11;

  if (resumableCurrentApplication) {
    return {
      applicationId: prevApplication.id,
      stepsCompleted: prevApplication.stepsCompleted,
      customCode: CustomCode.RESUME_EXISTING_APPLICATION,
    };
  }

  const resumablePreviousApplication = otherApplications.find(
    (application) =>
      application.stepsCompleted >= 3 && application.stepsCompleted < 11,
  );

  if (resumablePreviousApplication) {
    return {
      applicationId: resumablePreviousApplication.id,
      stepsCompleted: resumablePreviousApplication.stepsCompleted,
      customCode: CustomCode.RESUME_EXISTING_APPLICATION,
    };
  }

  // -------------------------------------------------------
  // 7.2 ENFORCE THE MAXIMUM TWO-RECORD LIMIT
  // -------------------------------------------------------

  // Count all existing accounts and other applications.
  // The current application is excluded from this count.

  const existingAccountCount = accountsWithSameNid.length;
  const existingApplicationCount = otherApplications.length;

  const totalExistingRecords = existingAccountCount + existingApplicationCount;

  // A user can have at most TWO records in total:
  //
  // 2 applications
  // 2 accounts
  // 1 account + 1 application
  //
  // A third record must never be created.

  if (totalExistingRecords >= 2) {
    return {
      //MAX_ACCOUNTS_REACHED
      customCode:
        existingApplicationCount >= 2
          ? CustomCode.MAX_APPLICATIONS_REACHED
          : CustomCode.MAX_LIMIT_REACHED,
    };
  }

  // -------------------------------------------------------
  // 7.3 RESOLVE THE ACCOUNT TO LINK
  // -------------------------------------------------------

  // If exactly one account exists and no other application
  // exists, the current application may be linked to it.
  //
  // If no account exists, leave parentId unchanged.
  //
  // The total-record restriction above prevents linking
  // when another application already exists alongside it.

  const account = existingAccountCount === 1 ? accountsWithSameNid[0] : null;

  // Preserve the existing second-product restriction.

  if (otherApplications.some((item) => item.termsAccepted)) {
    customCode = CustomCode.SECOND_APPLICATION_REQUIRES_DIFFERENT_PRODUCT;
  }

  // -------------------------------------------------------
  // 8. NO IMAGE CHANGED: COPY SAVED NID DATA
  // -------------------------------------------------------

  if (!frontChanged && !backChanged) {
    const source = prevApplicationNidImages;

    const application = await prisma.application.update({
      where: {
        id: applicationId,
      },
      data: {
        // Preserve current values when they already exist.
        nameEn:
          prevApplication.nameEn ??
          prevAccount?.nameEn ??
          source?.nameEn ??
          null,

        nameBn:
          prevApplication.nameBn ??
          prevAccount?.nameBn ??
          source?.nameBn ??
          null,

        dateOfBirth:
          prevApplication.dateOfBirth ??
          prevAccount?.dateOfBirth ??
          source?.dateOfBirth ??
          null,

        fatherName:
          prevApplication.fatherName ??
          prevAccount?.fatherName ??
          source?.fatherName ??
          null,

        motherName:
          prevApplication.motherName ??
          prevAccount?.motherName ??
          source?.motherName ??
          null,

        photo:
          prevApplication.photo ?? prevAccount?.photo ?? source?.photo ?? null,

        nidPresentAddress:
          prevApplication.nidPresentAddress ??
          prevAccount?.nidPresentAddress ??
          source?.nidPresentAddress ??
          null,

        nidPermanentAddress:
          prevApplication.nidPermanentAddress ??
          prevAccount?.nidPermanentAddress ??
          source?.nidPermanentAddress ??
          null,

        nidCountry:
          prevApplication.nidCountry ??
          prevAccount?.nidCountry ??
          source?.nidCountry ??
          "Bangladesh",

        nationalId: nidNumber,

        ...(frontImageUnchanged && {
          frontNidImage: savedFrontImage.url,
          frontNidImagePublicId: savedFrontImage.publicId,
        }),

        ...(backImageUnchanged && {
          backNidImage: savedBackImage.url,
          backNidImagePublicId: savedBackImage.publicId,
        }),

        ocrText:
          prevApplication.ocrText ??
          prevAccount?.ocrText ??
          source?.ocrText ??
          null,

        mockApiResponse:
          prevApplication.mockApiResponse ??
          prevAccount?.mockApiResponse ??
          source?.mockApiResponse ??
          null,

        // Link only to the account belonging to the identified NID.
        // The duplicate check above ensures another application
        // is not already linked to this account.

        ...(account && {
          parentId: account.id,
        }),

        ...(prevApplication.stepsCompleted < 3 && {
          stepsCompleted: 3,
        }),
      },
      select: {
        id: true,
        stepsCompleted: true,
        termsAccepted: true,
      },
    });

    return {
      ...application,
      customCode,
    };
  }

  // -------------------------------------------------------
  // 9. VERIFY THE IDENTIFIED NID
  // -------------------------------------------------------

  const governmentResponse: BangladeshNidMockResponse =
    await verifyNidWithGovernment(nidNumber);

  if (!governmentResponse) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "NID record not found! You can not open an account with us",
      0,
    );
  }

  // -------------------------------------------------------
  // 10. UPLOAD ONLY THE CHANGED IMAGES
  // -------------------------------------------------------

  const uploadedAssets: UploadApiResponse[] = [];

  let frontUploadResult: UploadApiResponse | null = null;
  let backUploadResult: UploadApiResponse | null = null;

  try {
    if (frontImage) {
      frontUploadResult = await uploadImage(frontImage.buffer);
      uploadedAssets.push(frontUploadResult);
    }

    if (backImage) {
      backUploadResult = await uploadImage(backImage.buffer);
      uploadedAssets.push(backUploadResult);
    }

    // -----------------------------------------------------
    // 11. PREPARE DATABASE UPDATE
    // -----------------------------------------------------

    const presentAddress = [
      governmentResponse.presentAddress?.house,
      governmentResponse.presentAddress?.road,
      governmentResponse.presentAddress?.postOffice,
      governmentResponse.presentAddress?.district,
    ]
      .filter(Boolean)
      .join(", ");

    const permanentAddress = [
      governmentResponse.permanentAddress?.house,
      governmentResponse.permanentAddress?.road,
      governmentResponse.permanentAddress?.postOffice,
      governmentResponse.permanentAddress?.district,
    ]
      .filter(Boolean)
      .join(", ");

    const mergedOcrText = mergeOcrText(
      prevApplication.ocrText ?? prevApplicationNidImages?.ocrText ?? null,
      {
        ...(frontText !== undefined && {
          frontText,
        }),
        ...(backText !== undefined && {
          backText,
        }),
      },
    );

    const dateOfBirth = fields?.dateOfBirth
      ? new Date(fields.dateOfBirth)
      : null;

    const validDateOfBirth =
      dateOfBirth && !Number.isNaN(dateOfBirth.getTime()) ? dateOfBirth : null;

    const updateData = {
      // Update fields extracted from changed images.
      ...(fields?.nameEn && {
        nameEn: fields.nameEn,
      }),

      ...(fields?.nameBn && {
        nameBn: fields.nameBn,
      }),

      ...(validDateOfBirth && {
        dateOfBirth: validDateOfBirth,
      }),

      ...(fields?.fatherName && {
        fatherName: fields.fatherName,
      }),

      ...(fields?.motherName && {
        motherName: fields.motherName,
      }),

      photo: governmentResponse.photo,

      nidPresentAddress: presentAddress || null,

      nidPermanentAddress: permanentAddress || null,

      nidCountry: governmentResponse.country ?? "Bangladesh",

      nationalId: nidNumber,

      ocrText: mergedOcrText,

      mockApiResponse: JSON.stringify(governmentResponse),

      // Reuse unchanged image references when necessary.
      ...(frontImageUnchanged && {
        frontNidImage: savedFrontImage.url,
        frontNidImagePublicId: savedFrontImage.publicId,
      }),

      ...(backImageUnchanged && {
        backNidImage: savedBackImage.url,
        backNidImagePublicId: savedBackImage.publicId,
      }),

      // Replace only changed image references.
      ...(frontUploadResult && {
        frontNidImage: frontUploadResult.secure_url,
        frontNidImagePublicId: frontUploadResult.public_id,
      }),

      ...(backUploadResult && {
        backNidImage: backUploadResult.secure_url,
        backNidImagePublicId: backUploadResult.public_id,
      }),

      ...(prevApplication.stepsCompleted < 3 && {
        stepsCompleted: 3,
      }),
    };

    // -----------------------------------------------------
    // 12. UPDATE THE CURRENT APPLICATION
    // -----------------------------------------------------

    const application = await prisma.application.update({
      where: {
        id: applicationId,
      },
      data: updateData,
      select: {
        id: true,
        createdAt: true,
        termsAccepted: true,
        stepsCompleted: true,
      },
    });

    // -----------------------------------------------------
    // 13. DELETE ONLY REPLACED CURRENT APPLICATION ASSETS
    // -----------------------------------------------------

    const oldAssetsToDelete: string[] = [];

    if (frontUploadResult && prevApplication.frontNidImagePublicId) {
      oldAssetsToDelete.push(prevApplication.frontNidImagePublicId);
    }

    if (backUploadResult && prevApplication.backNidImagePublicId) {
      oldAssetsToDelete.push(prevApplication.backNidImagePublicId);
    }

    // Do not delete assets belonging to the source application.
    // They may still be referenced by that application.

    for (const publicId of oldAssetsToDelete) {
      try {
        await deleteImage(publicId);
      } catch (error) {
        console.error(
          `Failed to delete previous Cloudinary image (${publicId}):`,
          error,
        );
      }
    }

    // -----------------------------------------------------
    // 14. DEVELOPMENT LOGGING
    // -----------------------------------------------------

    if (config.node_env === NodeEnvTypes.DEVELOPMENT) {
      console.log(
        "\nUpdated application:",
        application,
        "\nChanged sides:",
        {
          front: frontChanged,
          back: backChanged,
        },
        "\nIdentified NID:",
        nidNumber,
        "\nExtracted fields:",
        fields,
        "\nGovernment response:",
        governmentResponse,
      );
    }

    return {
      ...application,
      customCode,
    };
  } catch (error) {
    // Clean up newly uploaded Cloudinary assets if the
    // upload/database operation fails.

    for (const asset of uploadedAssets) {
      try {
        await deleteImage(asset.public_id);
      } catch (cleanupError) {
        console.error(
          `Failed to clean up newly uploaded Cloudinary image (${asset.public_id}):`,
          cleanupError,
        );
      }
    }

    throw error;
  }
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
      stepsCompleted: true,
    },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  const threshold = Number(config.face_match_threshold ?? 75);
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "FACE_MATCH_THRESHOLD must be a number between 0 and 100.",
      application.stepsCompleted,
    );
  }

  const matched = comparison.similarity >= threshold;
  if (!matched) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "Your selfie does not sufficiently match the photograph on your NID.",
      application.stepsCompleted,
    );
  }

  await prisma.application.update({
    where: { id: applicationId },
    data: {
      ...(application.stepsCompleted < 4 && { stepsCompleted: 4 }),
    },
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
      0,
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
      stepsCompleted: true,
    },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
    );
  }

  const existingAccounts = await prisma.account.findMany({
    where: {
      nationalId: application.nationalId,
      id: { not: application.nationalId },
      termsAccepted: true,
    },
    select: {
      accountType: true,
      product: true,
    },
  });

  const sameAccountProductExists = existingAccounts.some(
    (item) => item.accountType === accountType && item.product === product,
  );

  if (sameAccountProductExists) {
    throw new AppError(
      httpStatus.CONFLICT,
      "You already have an account with this product using this NID. Please select a different product.",
      application.stepsCompleted,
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

  const sameApplicationProductExists = existingApplications.some(
    (item) => item.accountType === accountType && item.product === product,
  );

  if (sameApplicationProductExists) {
    throw new AppError(
      httpStatus.CONFLICT,
      "You have already applied for this product using this NID. Please select a different product.",
      application.stepsCompleted,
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
      ...(application.stepsCompleted < 5 && { stepsCompleted: 5 }),
    },
  });

  return updatedApplication;
}

async function getAddresses(applicationId: string) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
    );

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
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
      0,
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
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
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
      ...(application.stepsCompleted < 6 && { stepsCompleted: 6 }),
    },
  });

  return updatedApplication;
}

async function getNidPersonalInformation(applicationId: string) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
    );

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
      application.stepsCompleted,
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
      0,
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
    // eTin
  } = payload;

  const eTin = Number(payload.eTin);

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
      application.stepsCompleted,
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
      eTin,
      ...(application.stepsCompleted < 7 && { stepsCompleted: 7 }),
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
      0,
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
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
      application.stepsCompleted,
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
      application.stepsCompleted,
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
      ...(application.stepsCompleted < 8 && { stepsCompleted: 8 }),
    },
  });

  return updatedApplication;
}

async function submitNomineeInformation(
  applicationId: string,
  nomineeImage: Express.Multer.File | null,
  frontDocumentImage: Express.Multer.File | null,
  backDocumentImage: Express.Multer.File | null,
  payload: NomineeInformationPayload,
) {
  if (!applicationId) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
    );
  }

  const {
    name,
    dateOfBirth,
    relation,
    documentType,
    documentNumber,

    area,
    country,
    division,
    district,
    postOffice,
    postalCode,

    nomineeImageUnchanged,
    frontDocumentImageUnchanged,
    backDocumentImageUnchanged,
  } = payload;

  // -------------------------------------------------------
  // 1. FETCH THE CURRENT APPLICATION
  // -------------------------------------------------------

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
      httpStatus.NOT_FOUND,
      "Your application was not found. Please complete the process step by step",
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before submitting nominee information",
      application.stepsCompleted,
    );
  }

  if (!application.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting nominee information",
      application.stepsCompleted,
    );
  }

  if (
    !application.accountType ||
    !application.transactionPlan ||
    !application.ownershipType ||
    !application.branchId ||
    !application.currency ||
    !application.product
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete product selection before submitting nominee information",
      application.stepsCompleted,
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting nominee information",
      application.stepsCompleted,
    );
  }

  if (
    !application.nameBn ||
    !application.fatherName ||
    !application.motherName
  ) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete personal information submission before submitting nominee information",
      application.stepsCompleted,
    );
  }

  if (!application.services || !application.debitCardName) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete account information submission before submitting nominee information",
      application.stepsCompleted,
    );
  }

  // -------------------------------------------------------
  // 2. RESOLVE EXISTING NOMINEE INFORMATION
  // -------------------------------------------------------

  const existingNominee = application.nominee;

  const imageChecks = [
    {
      name: "Nominee image",
      unchanged: nomineeImageUnchanged,
      file: nomineeImage,
      existingUrl: existingNominee?.nomineeImage,
      existingPublicId: existingNominee?.nomineeImagePublicId,
    },
    {
      name: "Front document image",
      unchanged: frontDocumentImageUnchanged,
      file: frontDocumentImage,
      existingUrl: existingNominee?.frontDocumentImage,
      existingPublicId: existingNominee?.frontDocumentImagePublicId,
    },
    {
      name: "Back document image",
      unchanged: backDocumentImageUnchanged,
      file: backDocumentImage,
      existingUrl: existingNominee?.backDocumentImage,
      existingPublicId: existingNominee?.backDocumentImagePublicId,
    },
  ] as const;

  for (const image of imageChecks) {
    if (image.unchanged && image.file) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `${image.name} cannot be uploaded and marked unchanged simultaneously.`,
        application.stepsCompleted,
      );
    }

    if (image.unchanged && (!image.existingUrl || !image.existingPublicId)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `${image.name} is marked unchanged, but its saved Cloudinary image could not be found. Please upload it again.`,
        application.stepsCompleted,
      );
    }

    if (!image.unchanged && !image.file) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Please upload ${image.name.toLowerCase()}.`,
        application.stepsCompleted,
      );
    }
  }

  // -------------------------------------------------------
  // 3. TRACK NEWLY UPLOADED CLOUDINARY ASSETS
  // -------------------------------------------------------

  const newlyUploaded: UploadApiResponse[] = [];

  try {
    // -----------------------------------------------------
    // 4. UPLOAD ONLY CHANGED IMAGES
    // -----------------------------------------------------

    // IMPORTANT:
    // uploadImage accepts Buffer, not Express.Multer.File.
    // Therefore, pass file.buffer.

    let nomineeImageUploadResult: UploadApiResponse | null = null;
    let frontDocumentImageUploadResult: UploadApiResponse | null = null;
    let backDocumentImageUploadResult: UploadApiResponse | null = null;

    if (nomineeImage) {
      nomineeImageUploadResult = await uploadImage(nomineeImage.buffer);

      newlyUploaded.push(nomineeImageUploadResult);
    }

    if (frontDocumentImage) {
      frontDocumentImageUploadResult = await uploadImage(
        frontDocumentImage.buffer,
      );

      newlyUploaded.push(frontDocumentImageUploadResult);
    }

    if (backDocumentImage) {
      backDocumentImageUploadResult = await uploadImage(
        backDocumentImage.buffer,
      );

      newlyUploaded.push(backDocumentImageUploadResult);
    }

    // -----------------------------------------------------
    // 5. RESOLVE FINAL IMAGE URLS AND PUBLIC IDS
    // -----------------------------------------------------

    // Newly uploaded images take precedence.
    // Otherwise, preserve the existing image.

    const finalNomineeImage =
      nomineeImageUploadResult?.secure_url ?? existingNominee?.nomineeImage;

    const finalFrontDocumentImage =
      frontDocumentImageUploadResult?.secure_url ??
      existingNominee?.frontDocumentImage;

    const finalBackDocumentImage =
      backDocumentImageUploadResult?.secure_url ??
      existingNominee?.backDocumentImage;

    // -----------------------------------------------------
    // 6. GUARANTEE REQUIRED IMAGE URLS
    // -----------------------------------------------------

    // Runtime validation above ensures that each image either
    // has a new upload or an existing image.
    //
    // These checks also make the types safe for Prisma.

    if (
      !finalNomineeImage ||
      !finalFrontDocumentImage ||
      !finalBackDocumentImage
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "All nominee images are required. Please upload the missing images.",
        application.stepsCompleted,
      );
    }

    // -----------------------------------------------------
    // 7. PREPARE PRISMA DATA
    // -----------------------------------------------------

    const nomineeImageUrl =
      nomineeImageUploadResult?.secure_url ?? existingNominee?.nomineeImage;

    const nomineeImagePublicId =
      nomineeImageUploadResult?.public_id ??
      existingNominee?.nomineeImagePublicId;

    const frontDocumentImageUrl =
      frontDocumentImageUploadResult?.secure_url ??
      existingNominee?.frontDocumentImage;

    const frontDocumentImagePublicId =
      frontDocumentImageUploadResult?.public_id ??
      existingNominee?.frontDocumentImagePublicId;

    const backDocumentImageUrl =
      backDocumentImageUploadResult?.secure_url ??
      existingNominee?.backDocumentImage;

    const backDocumentImagePublicId =
      backDocumentImageUploadResult?.public_id ??
      existingNominee?.backDocumentImagePublicId;

    // Explicitly validate all six required Cloudinary values.
    if (
      !nomineeImageUrl ||
      !nomineeImagePublicId ||
      !frontDocumentImageUrl ||
      !frontDocumentImagePublicId ||
      !backDocumentImageUrl ||
      !backDocumentImagePublicId
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "All nominee images must be uploaded or have valid existing Cloudinary references.",
        application.stepsCompleted,
      );
    }

    // TypeScript now knows all six values are strings.
    const nomineeData = {
      name,
      dateOfBirth,
      relation,
      documentType,
      documentNumber,

      nomineeImage: nomineeImageUrl,
      nomineeImagePublicId,

      frontDocumentImage: frontDocumentImageUrl,
      frontDocumentImagePublicId,

      backDocumentImage: backDocumentImageUrl,
      backDocumentImagePublicId,

      area,
      country,
      division,
      district,
      postOffice,
      postalCode,
    };

    // -----------------------------------------------------
    // 8. SAVE NOMINEE INFORMATION
    // -----------------------------------------------------

    const nominee = await prisma.$transaction(async (tx) => {
      const savedNominee = await tx.nominee.upsert({
        where: {
          applicationId,
        },

        create: {
          ...nomineeData,
          application: {
            connect: {
              id: applicationId,
            },
          },
        },

        update: nomineeData,
      });

      if (application.stepsCompleted < 9) {
        await tx.application.update({
          where: {
            id: applicationId,
          },
          data: {
            stepsCompleted: 9,
          },
        });
      }

      return savedNominee;
    });

    // -----------------------------------------------------
    // 9. DELETE REPLACED CLOUDINARY ASSETS
    // -----------------------------------------------------

    // Only delete old images when a replacement was uploaded.
    // Never delete an image that was marked unchanged.

    const oldPublicIdsToDelete = [
      nomineeImageUploadResult ? existingNominee?.nomineeImagePublicId : null,

      frontDocumentImageUploadResult
        ? existingNominee?.frontDocumentImagePublicId
        : null,

      backDocumentImageUploadResult
        ? existingNominee?.backDocumentImagePublicId
        : null,
    ].filter((publicId): publicId is string => Boolean(publicId));

    // Database persistence has succeeded.
    // Cloudinary cleanup failures should not invalidate the update.

    const deletionResults = await Promise.allSettled(
      oldPublicIdsToDelete.map((publicId) => deleteImage(publicId)),
    );

    for (const result of deletionResults) {
      if (result.status === "rejected") {
        console.error(
          "Failed to delete replaced nominee image from Cloudinary:",
          result.reason,
        );
      }
    }

    return nominee;
  } catch (error) {
    // -----------------------------------------------------
    // 10. CLEAN UP NEW UPLOADS IF THE OPERATION FAILS
    // -----------------------------------------------------

    // Do not leave newly uploaded Cloudinary assets behind
    // when the database operation or another step fails.

    const cleanupResults = await Promise.allSettled(
      newlyUploaded.map((image) => deleteImage(image.public_id)),
    );

    for (const result of cleanupResults) {
      if (result.status === "rejected") {
        console.error(
          "Failed to clean up newly uploaded nominee image:",
          result.reason,
        );
      }
    }

    throw error;
  }
}

async function submitSignature(
  applicationId: string,
  signatureImage: Express.Multer.File | null,
  payload: UploadSignaturePayload,
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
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
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.services || !application.debitCardName) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete account information submission before submitting your nominee information",
      application.stepsCompleted,
    );
  }

  if (!application.nominee) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete nominee information submission before submitting your signature",
      application.stepsCompleted,
    );
  }

  const signatureImageUnchanged = payload.signatureImageUnchanged;

  if (signatureImageUnchanged && signatureImage) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Signature image cannot be uploaded and marked unchanged simultaneously.`,
      application.stepsCompleted,
    );
  }

  if (
    signatureImageUnchanged &&
    (!application.signatureImage || !application.signatureImagePublicId)
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Signature image is marked unchanged, but its saved Cloudinary image could not be found. Please upload it again.`,
      application.stepsCompleted,
    );
  }

  if (!signatureImageUnchanged && !signatureImage) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Please upload your signature.`,
      application.stepsCompleted,
    );
  }

  try {
    let signatureImageUploadResult: UploadApiResponse | null = null;

    if (signatureImage) {
      signatureImageUploadResult = await uploadImage(signatureImage.buffer);
    }

    const finalSignatureImage =
      signatureImageUploadResult?.secure_url ?? application?.signatureImage;

    if (!finalSignatureImage) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Your signature is required. Please upload the signature image.",
        application.stepsCompleted,
      );
    }

    const signatureImageUrl =
      signatureImageUploadResult?.secure_url ?? application?.signatureImage;

    const signatureImagePublicId =
      signatureImageUploadResult?.public_id ??
      application?.signatureImagePublicId;

    if (!signatureImageUrl || !signatureImagePublicId) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Signature image must be uploaded or have valid existing Cloudinary references.",
        application.stepsCompleted,
      );
    }

    // TypeScript now knows all six values are strings.
    const data = {
      signatureImage: signatureImageUrl,
      signatureImagePublicId,
    };

    const updatedApplication = await prisma.application.update({
      where: {
        id: applicationId,
      },
      data: {
        ...data,
        ...(application.stepsCompleted < 10 && { stepsCompleted: 10 }),
      },
    });

    if (signatureImageUploadResult && application.signatureImagePublicId) {
      try {
        await deleteImage(application.signatureImagePublicId);
      } catch (error) {
        console.log("Cloudinary image deletion failed: ", error);

        deleteImage(application.signatureImagePublicId);
      }
    }
    return updatedApplication;
  } catch (error) {
    try {
      if (application.signatureImagePublicId)
        await deleteImage(application?.signatureImagePublicId);
    } catch (error) {
      console.log("Cloudinary image deletion failed: ", error);

      if (application.signatureImagePublicId)
        deleteImage(application?.signatureImagePublicId);
    }

    throw error;
  }
}

async function myApplicationData(applicationId: string) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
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
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.services || !application.debitCardName) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete account information submission before submitting your nominee information",
      application.stepsCompleted,
    );
  }

  if (!application.nominee) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete nominee information submission before submitting your signature",
      application.stepsCompleted,
    );
  }

  if (!application.signatureImage) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete signature submission before confirming your application",
      application.stepsCompleted,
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
      0,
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
      0,
    );
  }

  if (!application.contactNumberVerified) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact number verification before uploading your NID image",
      application.stepsCompleted,
    );
  }

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.permanentAddress || !application.presentAddress) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete contact information submission before submitting your personal information",
      application.stepsCompleted,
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
      application.stepsCompleted,
    );
  }

  if (!application.services || !application.debitCardName) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete account information submission before submitting your nominee information",
      application.stepsCompleted,
    );
  }

  if (!application.nominee) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete nominee information submission before submitting your signature",
      application.stepsCompleted,
    );
  }

  if (!application.signatureImage) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete signature submission before confirming your application",
      application.stepsCompleted,
    );
  }

  if (!termsAccepted)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please read and accept all the terms and conditions first!",
      application.stepsCompleted,
    );

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: {
      termsAccepted: true,
      ...(application.stepsCompleted < 11 && { stepsCompleted: 11 }),
    },
  });

  return updatedApplication;
}

async function continuePreviousApplication(
  applicationId: string,
  prevApplicationId: string,
) {
  if (!applicationId)
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
    );

  const application = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
  });

  if (!application)
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Your application not found! Please restart your application",
      0,
    );

  const jwtPayload = {
    applicationId: application.id,
    contactNumber: application?.contactNumber,
    gender: application?.gender,
  };

  if (applicationId !== prevApplicationId) {
    await prisma.application.delete({
      where: { id: prevApplicationId },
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

async function getNidImages(contactNumber: string) {
  if (!contactNumber) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
    );
  }

  const application = await prisma.application.findFirst({
    where: {
      contactNumber,
      contactNumberVerified: true,
    },
    select: {
      frontNidImage: true,
      backNidImage: true,
    },
  });

  if (application?.frontNidImage && application.backNidImage) {
    return {
      frontNidImage: application.frontNidImage,
      backNidImage: application.backNidImage,
    };
  }

  const account = await prisma.account.findFirst({
    where: {
      contactNumber,
      contactNumberVerified: true,
    },
    select: {
      frontNidImage: true,
      backNidImage: true,
    },
  });

  return {
    frontNidImage: account?.frontNidImage,
    backNidImage: account?.backNidImage,
  };
}

async function myData(applicationId: string) {
  if (!applicationId) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Please complete the account opening process step by step",
      0,
    );
  }

  const application = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
    include: {
      nominee: true,
      branch: true,
      parentAccount: true,
    },
  });

  if (!application) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Your application not found! Please complete the process step by step",
      0,
    );
  }

  // Return the application if it is not associated with an account.
  if (!application.parentAccount) {
    return application;
  }

  // Otherwise, retrieve the associated account.
  const account = await prisma.account.findUnique({
    where: {
      // biome-ignore lint/style/noNonNullAssertion: <sd>
      id: application.parentId!,
    },
    include: {
      nominee: true,
      branch: true,
      childId: true,
    },
  });

  return account ?? application;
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
  continuePreviousApplication,
  getNidImages,
  myData,
};
