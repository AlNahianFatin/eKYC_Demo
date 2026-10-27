import { adminService } from "./admin.service";
import { catchAsync } from "../../utils/catchAsync";
import type { Request, Response } from "express";
import httpStatus from "http-status";
import { sendResponse } from "../../utils/sendResponse";

const addNidRecord = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const photo = files?.["photo"] ? files["photo"][0] : null;

  if (!photo) throw new Error("Photo must be uploaded");

  const payload = req.body;

  const result = await adminService.addNidRecord(payload, photo);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: `NID record created successfully`,
    data: result,
  });
});

const updateNidRecord = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const photo = files?.["photo"] ? files["photo"][0] : null;

  if (!photo) throw new Error("Photo must be uploaded");

  const payload = req.body;

  const result = await adminService.addNidRecord(payload, photo);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: `NID record created successfully`,
    data: result,
  });
});

const removeNidRecord = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const photo = files?.["photo"] ? files["photo"][0] : null;

  if (!photo) throw new Error("Photo must be uploaded");

  const payload = req.body;

  const result = await adminService.addNidRecord(payload, photo);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: `NID record created successfully`,
    data: result,
  });
});

export const adminController = {
  addNidRecord,
  updateNidRecord,
  removeNidRecord,
};
