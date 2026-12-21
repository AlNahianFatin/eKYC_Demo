import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { authService } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";

const refreshToken = catchAsync(
  async (_req: Request, _res: Response, _next: NextFunction) => {
    // const refreshToken = req.cookies.refreshToken;
    // if (!refreshToken)
    //     throw new Error("Session expired. Please log in again");
    // const { accessToken } = await authService.refreshToken(refreshToken);
    // res.cookie("accessToken", accessToken, {
    //     httpOnly: true,
    //     secure: false,
    //     sameSite: "none",
    //     maxAge: 24 * 60 * 60 * 1000
    // });
    // sendResponse(res, {
    //     success: true,
    //     statusCode: httpStatus.OK,
    //     message: "Token refreshed successfully",
    //     data: { accessToken }
    // });
  },
);

// const myApplication = catchAsync(
//   async (req: Request, res: Response, _next: NextFunction) => {
//     const applicationId = req.user?.applicationId as string;

//     const result = await authService.myApplication(applicationId);

//     sendResponse(res, {
//       success: true,
//       statusCode: httpStatus.OK,
//       message: "Application records retrieved successfully",
//       data: result,
//     });
//   },
// );

const clearRecords = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const applicationId = req.user?.applicationId as string;

    const result = await authService.clearRecords(applicationId);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "application records cleared successfully",
      data: result,
    });
  },
);

export const authController = {
  refreshToken,
  clearRecords,
};
