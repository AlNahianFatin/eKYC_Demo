import { applicationService } from "./application.service";
import { hasValidImageSignature } from "../../middlewares/nidUpload";
import httpStatus from "http-status";
import type { NextFunction, Request, Response } from "express";
import {
  submitNomineeInfoZodSchema,
  submitSignatureZodSchema,
} from "./application.validation";
import type {
  AccountInformationPayload,
  ContactInformation,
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
      message: "Contact number submitted successfully",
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
      message: "OTP verified successfully",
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
      message: "OTP resent to your provided contact number successfully",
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
    const applicationId = req.user?.applicationId as string | undefined;
    const contactNumber = req.user?.contactNumber as string | undefined;

    if (!applicationId) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please complete the account opening process step by step",
      );
    }

    if (!contactNumber) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please complete the account opening process step by step",
      );
    }

    const files = req.files as
      | {
          frontImage?: Express.Multer.File[];
          backImage?: Express.Multer.File[];
        }
      | undefined;

    const frontImage = files?.frontImage?.[0];
    const backImage = files?.backImage?.[0];

    const frontFlag = req.body.frontImageUnchanged;
    const backFlag = req.body.backImageUnchanged;

    if (
      !["true", "false"].includes(frontFlag) ||
      !["true", "false"].includes(backFlag)
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid NID image upload information",
      );
    }

    const frontImageUnchanged = frontFlag === "true";
    const backImageUnchanged = backFlag === "true";

    if (
      (frontImage && frontImageUnchanged) ||
      (backImage && backImageUnchanged)
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "An uploaded image cannot also be marked as unchanged",
      );
    }

    if (!frontImage && !frontImageUnchanged) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please upload the front side of your NID card",
      );
    }

    if (!backImage && !backImageUnchanged) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please upload the back side of your NID card",
      );
    }

    for (const file of [frontImage, backImage]) {
      if (!file) continue;

      if (!hasValidImageSignature(file.buffer, file.mimetype)) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          `Invalid image content for ${file.fieldname}.`,
        );
      }
    }

    const result = await applicationService.uploadNidImages(
      applicationId,
      contactNumber,
      {
        frontImage,
        backImage,
        frontImageUnchanged,
        backImageUnchanged,
      },
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      customCode: result.customCode || undefined,
      message: "NID images processed successfully",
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
      message: "Liveness and face matching completed successfully.",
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

    if (!applicationId) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please complete the account opening process step by step",
      );
    }

    // const files = req.files as {
    //   [fieldname: string]: Express.Multer.File[];
    // };

    const files = req.files as
      | Record<string, Express.Multer.File[]>
      | undefined;

    const nomineeImage = files?.nomineeImage?.[0] ?? null;
    const frontDocumentImage = files?.frontDocumentImage?.[0] ?? null;
    const backDocumentImage = files?.backDocumentImage?.[0] ?? null;

    const validationData = {
      nomineeImage,
      frontDocumentImage,
      backDocumentImage,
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
      frontDocumentImage,
      backDocumentImage,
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
    // const payload = req?.body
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
      payload,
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

    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: config.node_env !== "DEVELOPMENT",
      sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
      path: "/",
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: config.node_env !== "DEVELOPMENT",
      sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
      path: "/",
    });

    res.cookie(
      "accessToken",
      { submitted: true },
      {
        httpOnly: true,
        secure: config.node_env !== "DEVELOPMENT",
        sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
        maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
        path: "/",
      },
    );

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
      applicationId,
      prevApplicationId,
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
      message: "Continue from previously completed step",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getNidImages(req: Request, res: Response, next: NextFunction) {
  const contactNumber = req.user?.contactNumber as string;

  try {
    const result = await applicationService.getNidImages(contactNumber);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "NID images retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function myData(req: Request, res: Response, next: NextFunction) {
  try {
    const applicationId = req.user?.applicationId as string;
    // const applicationId = req.params.applicationId as string;

    const result = await applicationService.myData(applicationId);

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
  continuePreviousApplication,
  getNidImages,
  myData,
  // getNidRecord,
};
