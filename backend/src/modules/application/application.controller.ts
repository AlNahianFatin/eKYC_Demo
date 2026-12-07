import { applicationService } from "./application.service";
import { hasValidImageSignature } from "../../middlewares/nidUpload";
import httpStatus from "http-status";
import type { NextFunction, Request, Response } from "express";
import {
  nidUploadBodyZodSchema,
  submitNomineeInfoZodSchema,
  submitSignatureZodSchema,
} from "./application.validation";
import type {
  AccountInformationPayload,
  ContactInformation,
  NidUploadRequest,
  PersonalInformationPayload,
  SelectProduct,
} from "./application.interface";
import { AppError } from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";
import config from "../../config";

async function SubmitContactNumber(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const contactNumber = req.body?.contactNumber as string;

    if (!contactNumber)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please provide a contact number first",
      );

    const result = await applicationService.SubmitContactNumber(contactNumber);

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: config.node_env !== "DEVELOPMENT",
      sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
      maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
      path: "/",
    });

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: config.node_env !== "DEVELOPMENT",
      sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    // res.status(httpStatus.OK).json({
    //   success: true,
    //   message: "Contact number submitted successfully",
    //   data: result,
    // });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message:
        "Contact number submitted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function VerifyContactNumber(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;

    const otp = req.body?.otp;

    if (!applicationId)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please provide a contact number first",
      );

    await applicationService.VerifyContactNumber(applicationId, otp);

    // res.status(httpStatus.OK).json({
    //   success: true,
    //   message: "OTP verified successfully",
    //   data: null,
    // });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message:
        "OTP verified successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
}

async function resendOtp(req: Request, res: Response, next: NextFunction) {
  try {
    const applicationId = req.user?.applicationId as string;

    if (!applicationId)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please provide a contact number first",
      );

    const result = await applicationService.resendOtp(applicationId);

    // res.status(httpStatus.OK).json({
    //   success: true,
    //   message: "OTP resent to your provided contact number successfully",
    //   data: result,
    // });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message:
        "OTP resent to your provided contact number successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function uploadNidImages(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;

    const body = nidUploadBodyZodSchema.safeParse(req.body);

    if (!body.success) {
      res.status(httpStatus.BAD_REQUEST).json({
        success: false,
        message: "Invalid applicationId",
        issues: body.error.flatten(),
      });
      return;
    }

    if (!applicationId)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please complete the account opening process step by step",
      );

    // Multer .fields() stores files in req.files.
    const files = req.files as
      | {
        frontImage?: Express.Multer.File[];
        backImage?: Express.Multer.File[];
      }
      | undefined;

    const frontImage = files?.frontImage?.[0];
    const backImage = files?.backImage?.[0];

    if (!frontImage || !backImage) {
      res.status(httpStatus.BAD_REQUEST).json({
        success: false,
        message:
          "Both front side and back side images of your NID are required",
      });
      return;
    }

    for (const file of [frontImage, backImage]) {
      if (!hasValidImageSignature(file.buffer, file.mimetype)) {
        res.status(httpStatus.BAD_REQUEST).json({
          success: false,
          message: `Invalid image content for ${file.fieldname}.`,
        });
        return;
      }
    }

    const payload = {
      frontImage,
      backImage,
    };

    const result = await applicationService.uploadNidImages(
      applicationId,
      payload as unknown as NidUploadRequest,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      customCode: result.customCode,
      message: "NID images verified successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function verifyFace(req: Request, res: Response, next: NextFunction) {
  try {
    const applicationId = req.user?.applicationId;
    const selfie = req.file;
    const sessionToken = req.body?.sessionToken;
    const evidence = req.body?.evidence;

    if (!applicationId) {
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        "Your account session is invalid. Please start again.",
      );
    }

    if (!selfie) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please submit your captured selfie.",
      );
    }

    if (!hasValidImageSignature(selfie.buffer, selfie.mimetype)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "The selfie image is invalid.",
      );
    }

    if (typeof sessionToken !== "string" || typeof evidence !== "string") {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Liveness session proof is missing.",
      );
    }

    const result = await applicationService.verifyFace(
      applicationId,
      selfie,
      sessionToken,
      evidence,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Liveliness and face matching completed successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function addProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const applicationId = req.user?.applicationId as string;

    const payload = req.body as SelectProduct;

    if (!payload) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please select all the fields first to proceed",
      );
    }

    const result = await applicationService.addProduct(applicationId, payload);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Selected products added successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getAddresses(req: Request, res: Response, next: NextFunction) {
  try {
    const applicationId = req.user?.applicationId as string;

    const result = await applicationService.getAddresses(applicationId);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Permanent and present addresses retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function addContactInformation(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;

    const payload = req.body as ContactInformation;

    if (!payload) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please fill up all the fields first to proceed",
      );
    }

    const result = await applicationService.addContactInformation(
      applicationId,
      payload,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Contact information submitted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getNidPersonalInformation(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;

    const result =
      await applicationService.getNidPersonalInformation(applicationId);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "User name (english) and date of birth retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function submitPersonalInformation(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;

    const payload = req.body as PersonalInformationPayload;

    if (!payload) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please fill up all the fields first to proceed",
      );
    }

    const result = await applicationService.submitPersonalInformation(
      applicationId,
      payload,
    );

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: config.node_env !== "DEVELOPMENT",
      sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
      maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
      path: "/",
    });

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: config.node_env !== "DEVELOPMENT",
      sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Personal information submitted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function submitAccountInformation(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;

    const payload = req.body as AccountInformationPayload;

    if (!payload) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please fill up all the fields first to proceed",
      );
    }

    const result = await applicationService.submitAccountInformation(
      applicationId,
      payload,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Account information submitted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function submitNomineeInformation(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;

    const files = req.files as {
      [fieldname: string]: Express.Multer.File[];
    };

    const nomineeImage = files?.nomineeImage?.[0] ?? null;
    const frontImage = files?.frontImage?.[0] ?? null;
    const backImage = files?.backImage?.[0] ?? null;

    const validationData = {
      nomineeImage,
      frontImage,
      backImage,
      ...req.body,
    };

    const zodValidationResult =
      submitNomineeInfoZodSchema.safeParse(validationData);

    if (!zodValidationResult.success) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        zodValidationResult.error.issues[0]?.message ??
        "Invalid nominee information",
      );
    }

    const payload = zodValidationResult.data;

    if (!payload) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please fill up all the fields first to proceed",
      );
    }

    const result = await applicationService.submitNomineeInformation(
      applicationId,
      nomineeImage,
      frontImage,
      backImage,
      payload,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Nominee information submitted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function submitSignature(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;
    const files = req.files as {
      [fieldname: string]: Express.Multer.File[];
    };

    const signatureImage = files?.signatureImage?.[0] ?? null;

    const validationData = {
      signatureImage,
      ...req.body,
    };

    const zodValidationResult =
      submitSignatureZodSchema.safeParse(validationData);

    if (!zodValidationResult.success) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        zodValidationResult.error.issues[0]?.message ??
        "Invalid signature image",
      );
    }

    const payload = zodValidationResult.data;

    if (!payload) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please fill up all the fields first to proceed",
      );
    }

    const result = await applicationService.submitSignature(
      applicationId,
      signatureImage,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Signature submitted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function myApplicationData(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;
    // const applicationId = req.params.applicationId as string;

    const result = await applicationService.myApplicationData(applicationId);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Application data retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function confirmMyApplication(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;

    const payload = req.body;

    if (!payload)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please read and accept all the terms and conditions first",
      );

    const result = await applicationService.confirmMyApplication(
      applicationId,
      payload,
    );

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message:
        "Application submitted successfully. Please wait for reviewal and approval",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function continuePreviousApplication(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { applicationId } = req.body;
    const prevApplicationId = req.user?.applicationId as string;

    if (!applicationId)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please read and accept all the terms and conditions first",
      );

    const result = await applicationService.continuePreviousApplication(
      applicationId, prevApplicationId);

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: config.node_env !== "DEVELOPMENT",
      sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
      maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
      path: "/",
    });

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: config.node_env !== "DEVELOPMENT",
      sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message:
        "Continue from previously completed step",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// async function getNidRecord(req: Request, res: Response, next: NextFunction) {
//   try {
//     const parsed = nidRecordIdSchema.safeParse(req.params);

//     if (!parsed.success) {
//       res.status(httpStatus.BAD_REQUEST).json({
//         success: false,
//         message: "Invalid record id",
//       });
//       return;
//     }

//     const record = await nidService.getNidRecord(parsed.data.id);

//     if (!record) {
//       res.status(httpStatus.NOT_FOUND).json({
//         success: false,
//         message: "NID record not found",
//       });
//       return;
//     }

//     res.json({
//       success: true,
//       data: {
//         ...record,
//         mockApiResponse: JSON.parse(record.mockApiResponse),
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// }

// async function getNidImage(req: Request, res: Response, next: NextFunction) {
//   try {
//     const parsed = nidRecordIdSchema.safeParse(req.params);
//     const side = req.params.side;

//     if (!parsed.success || (side !== "front" && side !== "back")) {
//       res.status(httpStatus.BAD_REQUEST).json({
//         success: false,
//         message: "Invalid record id or image side",
//       });
//       return;
//     }

//     const image = await nidService.getNidImage(parsed.data.id, side);

//     if (!image) {
//       res.status(httpStatus.NOT_FOUND).json({
//         success: false,
//         message: "NID record not found",
//       });
//       return;
//     }

//     const isFront = side === "front";

//     const bytes = isFront ? image.frontNidImage : image.backNidImage;

//     const mimeType = isFront ? image.frontMimeType : image.backMimeType;

//     const filename: string = String(
//       isFront ? image.frontFileName : image.backFileName,
//     );

//     const safeFilename = filename.replace(/["\\]/g, "_");

//     res.setHeader("Content-Type", mimeType);
//     res.setHeader("Content-Disposition", `inline; filename="${safeFilename}"`);
//     res.setHeader("Cache-Control", "no-store");

//     res.send(Buffer.from(bytes));
//   } catch (error) {
//     next(error);
//   }
// }

export const applicationController = {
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
  // getNidRecord,
  // getNidImage,
};
