import { nidService } from "./nid.service";
import { hasValidImageSignature } from "../../middlewares/nidUpload";
import httpStatus from "http-status";
import type { NextFunction, Request, Response } from "express";
import { nidRecordIdSchema, nidUploadBodySchema } from "./nid.validation";
import type { NidUploadRequest } from "./nid.interface";

async function uploadNidImages(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const body = nidUploadBodySchema.safeParse(req.body);
    if (!body.success) {
      res.status(httpStatus.BAD_REQUEST).json({
        success: false,
        message: "Invalid applicationId",
        issues: body.error.flatten(),
      });
      return;
    }
    const files = req.files as NidUploadRequest["files"];
    const front = files?.frontImage?.[0];
    const back = files?.backImage?.[0];
    if (!front || !back) {
      res.status(httpStatus.BAD_REQUEST).json({
        success: false,
        message: "Both frontImage and backImage are required.",
      });
      return;
    }
    for (const file of [front, back]) {
      if (!hasValidImageSignature(file.buffer, file.mimetype)) {
        res.status(httpStatus.BAD_REQUEST).json({
          success: false,
          message: `Invalid image content for ${file.fieldname}.`,
        });
        return;
      }
    }
    const result = await nidService.createNidRecord({
      applicationId: body.data.applicationId,
      frontImage: front,
      backImage: back,
    });
    res.status(httpStatus.CREATED).json({
      success: true,
      message:
        "NID images stored and OCR completed. Returned identity data is demo-only.",
      data: {
        id: result.record.id,
        applicationId: result.record.applicationId,
        createdAt: result.record.createdAt,
        ocr: result.ocr,
        rawText: result.rawText,
        nidApiResponse: result.mockResponse,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getNidRecord(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = nidRecordIdSchema.safeParse(req.params);
    if (!parsed.success) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json({ success: false, message: "Invalid record id" });
      return;
    }
    const record = await nidService.getNidRecord(parsed.data.id);
    if (!record) {
      res
        .status(httpStatus.NOT_FOUND)
        .json({ success: false, message: "NID record not found" });
      return;
    }
    res.json({
      success: true,
      data: {
        ...record,
        mockApiResponse: JSON.parse(record.mockApiResponse),
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getNidImage(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = nidRecordIdSchema.safeParse(req.params);
    const side = req.params.side;
    if (!parsed.success || (side !== "front" && side !== "back")) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json({ success: false, message: "Invalid record id or image side" });
      return;
    }
    const image = await nidService.getNidImage(parsed.data.id, side);
    if (!image) {
      res
        .status(httpStatus.NOT_FOUND)
        .json({ success: false, message: "NID record not found" });
      return;
    }
    const isFront = side === "front";
    const bytes = isFront ? image.frontImage : image.backImage;
    const mimeType = isFront ? image.frontMimeType : image.backMimeType;
    const filename = isFront ? image.frontFileName : image.backFileName;
    res.setHeader("Content-Type", mimeType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${filename.replace(/["\\\\]/g, "_")}"`,
    );
    res.setHeader("Cache-Control", "no-store");
    res.send(Buffer.from(bytes));
  } catch (error) {
    next(error);
  }
}

export const nidController = {
  getNidImage,
  getNidRecord,
  uploadNidImages,
};
