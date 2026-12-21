import { adminService } from "./admin.service";
import { catchAsync } from "../../utils/catchAsync";
import type { Request, Response } from "express";
import httpStatus from "http-status";
import { sendResponse } from "../../utils/sendResponse";
import config from "../../config";
import { AppError } from "../../utils/AppError";

const adminLogin = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await adminService.adminLogin(payload);
  const { accessToken, refreshToken } = result;

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: config.node_env !== "DEVELOPMENT",
    sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
    maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
    path: "/",
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: config.node_env !== "DEVELOPMENT",
    sameSite: config.node_env === "DEVELOPMENT" ? "lax" : "none",
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User logged in successfully",
    data: {
      accessToken,
      refreshToken,
    },
  });
});

const adminLogout = catchAsync(async (_req: Request, res: Response) => {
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

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User logged out successfully",
    data: null,
  });
});

const approveApplication = catchAsync(async (req: Request, res: Response) => {
  const applicationId = req.params.applicationId as string;

  const adminId = req.user?.adminId;

  if (!adminId)
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "You are not authorized to approve applications!",
    );

  if (!applicationId)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please select an application to approve",
    );

  const result = await adminService.approveApplication(adminId, applicationId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: `NID record created successfully`,
    data: result,
  });
});

export const adminController = {
  adminLogin,
  adminLogout,
  approveApplication,
};
