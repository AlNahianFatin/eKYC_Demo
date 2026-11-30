import { governmentResponseService } from "./governmentResponse.service";
import httpStatus from "http-status";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";
import { catchAsync } from "../../utils/catchAsync";

const addNidRecord = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const photo = files?.["photo"] ? files["photo"][0] : null;

  if (!photo)
    throw new Error("Please upload images of both sides of NID first");

  const payload = req.body;

  const result = await governmentResponseService.addNidRecord(payload, photo);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: `NID record added successfully`,
    data: result,
  });
});

async function getNidRecord(req: Request, res: Response, next: NextFunction) {
  try {
    const nationalId = req.params?.nationalId as string;

    if (!nationalId || typeof nationalId !== "string")
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please provide a national ID number first!",
      );

    const result = await governmentResponseService.getNidRecord(nationalId);

    if (!result) {
      res.status(httpStatus.NOT_FOUND).json({
        success: false,
        message: "NID record not found",
      });
      return;
    }

    res.json({
      verified: true,
      status: "VERIFIED_DEMO",
      source: "LOCAL_MOCK_DATABASE",
      nameEn: result.nameEn ?? null,
      dateOfBirth: result.dateOfBirth ? new Date(result.dateOfBirth) : null,
      photo: result.photo,
      presentAddress: result.presentAddress ?? null,
      permanentAddress: result.permanentAddress ?? null,
      country: result.country ?? null,
    });
  } catch (error) {
    next(error);
  }
}

const updateNidRecord = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const photo = files?.["photo"] ? files["photo"][0] : null;

  if (!id) throw new Error("Please select a user record first!");

  const payload = req.body;

  const result = await governmentResponseService.updateNidRecord(
    id,
    payload,
    photo,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: `NID record updated successfully`,
    data: result,
  });
});

const deleteNidRecord = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;

  if (!id) throw new Error("Please select an user record first!");

  await governmentResponseService.deleteNidRecord(id);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: `NID record deleted successfully`,
    data: null,
  });
});

export const governmentResponseController = {
  addNidRecord,
  getNidRecord,
  updateNidRecord,
  deleteNidRecord,
};
