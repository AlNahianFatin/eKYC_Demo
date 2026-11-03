import { prisma } from "../../lib/prisma";
import config from "../../config";
import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { jwtUtils } from "../../utils/jwt";
import type { SignOptions } from "jsonwebtoken";

async function AddContactNumber(contactNumber: string) {
  contactNumber = contactNumber.trim();

  if (!contactNumber)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please enter a valid contact number to continue",
    );

  const customer = await prisma.application.findUnique({
    where: {
      contactNumber,
    },
  });

  if (customer)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "You have already applied for an account with us. Please wait for the application to be processed",
    );

  const application = await prisma.application.create({
    data: {
      contactNumber,
    },
  });

  const jwtPayload = {
    applicationId: application.id,
    contactNumber,
  };

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as SignOptions,
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expires_in as SignOptions,
  );

  return { accessToken, refreshToken };
}

export const contactNumberService = {
  AddContactNumber,
};
