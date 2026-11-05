import type { NextFunction, Request, Response } from "express";
import { jwtUtils } from "../utils/jwt";
import config from "../config";
// import { Role } from "../../generated/prisma/enums";
import { catchAsync } from "../utils/catchAsync";
import type { JwtPayload } from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/AppError";
import httpStatus from "http-status";

declare global {
  namespace Express {
    interface Request {
      user?: {
        applicationId: string;
        contactNumber: string;
        // role: Role;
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
      throw new AppError(httpStatus.UNAUTHORIZED,
        "Token not found! Please follow the account opening process step by step",
      );

    if (!config.jwt_access_secret)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "JWT_ACCESS_SECRET is missing in the environment",
      );

    const verifiedToken = jwtUtils.verifyToken(token, config.jwt_access_secret);

    if (!verifiedToken.success) throw new AppError(httpStatus.BAD_REQUEST, verifiedToken.error);

    const { applicationId, contactNumber } = verifiedToken.data as JwtPayload;
    // const { id, name, email, role } = verifiedToken.data as JwtPayload;

    // if (requiredRoles.length && !requiredRoles.includes(role))
    //   throw new AppError(httpStatus.FORBIDDEN,
    //     "You don't have permission to access this resource.",
    //   );

    const user = await prisma.application.findUnique({
      where: {
        id: applicationId,
        contactNumber,
      },
    });

    if (!user)
      throw new AppError(httpStatus.NOT_FOUND,
        "You don't have permission to access this resource.",
      );

    req.user = {
      applicationId,
      contactNumber,
    };

    // if (user.status === "BANNED")
    //   throw new Error("YOur account is banned. Please contact support.");
    // const user = await prisma.user.findUnique({
    //   where: {
    //     id,
    //     name,
    //     email,
    //     role,
    //   },
    // });

    // if (!user)
    //   throw new Error(
    //     "Forbidden. You don't have permission to access this resource.",
    //   );

    // if (user.status === "BANNED")
    //   throw new Error("YOur account is banned. Please contact support.");

    // req.user = {
    //   id,
    //   name,
    //   email,
    //   role,
    // };

    next();
  });
};
