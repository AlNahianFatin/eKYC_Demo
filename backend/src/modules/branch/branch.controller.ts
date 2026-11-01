import { branchService } from "./branch.service";
import { catchAsync } from "../../utils/catchAsync";
import type { Request, Response } from "express";
import httpStatus from "http-status";
import { sendResponse } from "../../utils/sendResponse";

const getAllBranches = catchAsync(async (req: Request, res: Response) => {
  const result = await branchService.getAllBranches();

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: `Bank branches retrieved successfully`,
    data: result,
  });
});

const createBranch = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  const result = await branchService.createBranch(payload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: `Bank branch created successfully`,
    data: result,
  });
});

export const branchController = {
  getAllBranches,
  createBranch,
};
