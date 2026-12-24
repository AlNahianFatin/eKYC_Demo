import type { NextFunction, Request, Response } from "express";
import { jwtUtils } from "../utils/jwt";
import config from "../config";
// import { Role } from "../../generated/prisma/enums";
import { catchAsync } from "../utils/catchAsync";
import type { JwtPayload } from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/AppError";
import httpStatus from "http-status";
import type { Gender } from "../../generated/prisma/enums";

declare global {
  namespace Express {
    interface Request {
      user?: {
        applicationId: string;
        contactNumber: string;
        gender: Gender;
        adminId?: string;
      };
    }
  }
}

export const auth = () => {
  // export const auth = (...requiredRoles: Role[]) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.accessToken
      ? req.cookies.accessToken
      : req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization?.split(" ")[1]
        : req.headers.authorization;

    if (!token)
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        "Token not found! Please follow the account opening process step by step",
      );

    if (!config.jwt_access_secret)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "JWT_ACCESS_SECRET is missing in the environment",
      );

    const verifiedToken = jwtUtils.verifyToken(token, config.jwt_access_secret);

    if (!verifiedToken.success)
      throw new AppError(httpStatus.BAD_REQUEST, verifiedToken.error);

    const { adminId, applicationId, contactNumber, gender } =
      verifiedToken.data as JwtPayload;

    let user = null;

    if (!adminId) {
      user = await prisma.application.findUnique({
        where: {
          id: applicationId,
          contactNumber,
          gender,
        },
      });
    } else {
      user = await prisma.admin.findUnique({
        where: {
          id: adminId,
        },
      });
    }

    if (!user)
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        "You don't have permission to access this resource.",
      );

    if (!adminId && "termsAccepted" in user && user.termsAccepted)
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        "This application has already been submitted and can no longer be changed.",
      );

    req.user = {
      applicationId,
      contactNumber,
      gender,
      adminId,
    };

    next();
  });
};
