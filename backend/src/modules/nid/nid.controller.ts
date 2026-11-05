import { nidService } from "./nid.service";
import { hasValidImageSignature } from "../../middlewares/nidUpload";
import httpStatus from "http-status";
import type { NextFunction, Request, Response } from "express";
import { nidRecordIdSchema, nidUploadBodySchema } from "./nid.validation";
import type { NidUploadRequest } from "./nid.interface";
import { AppError } from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";

async function uploadNidImages(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const applicationId = req.user?.applicationId as string;
    // const applicationId = req.params.applicationId as string;
    const body = nidUploadBodySchema.safeParse(req.body);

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

    const result = await nidService.uploadNidImages(
      applicationId,
      payload as unknown as NidUploadRequest,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "NID images verified successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}


async function verifyFace(
  req: Request,
  res: Response,
  next: NextFunction,
) {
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
      throw new AppError(httpStatus.BAD_REQUEST, "Please submit your captured selfie.");
    }

    if (!hasValidImageSignature(selfie.buffer, selfie.mimetype)) {
      throw new AppError(httpStatus.BAD_REQUEST, "The selfie image is invalid.");
    }

    if (typeof sessionToken !== "string" || typeof evidence !== "string") {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Liveness session proof is missing.",
      );
    }

    const result = await nidService.verifyFace(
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

export const nidController = {
  uploadNidImages,
  verifyFace,
  // getNidRecord,
  // getNidImage,
};
