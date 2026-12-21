// import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
// import { ILoginUser, IRegisterUser, IUpdatePassword, IUpdateProfile } from "./auth.interface";
import type { JwtPayload, SignOptions } from "jsonwebtoken";
import config from "../../config";
import { jwtUtils } from "../../utils/jwt";
import { AppError } from "../../utils/AppError";
import httpStatus from "http-status";

// const registerUser = async (payload: IRegisterUser) => {
//     let { name, email, password, role } = payload;

//     if(role === Role.ADMIN)
//         throw new Error("Sorry, you are not permitted to create account of an admin!");

//     const hashedPassword = await bcrypt.hash(password, Number(config.bcrypt_salt_rounds));

//     const createUser: IRegisterUser = { name, email, password: hashedPassword, role };

//     const result = await prisma.user.create({
//         data: { ...createUser },
//         omit: { password: true }
//     })

//     return result;
// }

// const loginUser = async (payload: ILoginUser) => {
//     const { email, password } = payload;

//     const user = await prisma.user.findUnique({ where: { email } });

//     if (!user)
//         throw new Error(`No user account found for email '${email}'`);

//     if (user.status === ActiveStatus.BANNED)
//         throw new Error("Your account is banned. Please contact support.");

//     const isPasswordMatched = await bcrypt.compare(password, user.password);

//     if (!isPasswordMatched)
//         throw new Error("Password is incorrect");

//     const jwtPayload = {
//         id: user.id,
//         name: user.name,
//         email: user.email,
//         role: user.role
//     };

//     const accessToken = jwtUtils.createToken(jwtPayload, config.jwt_access_secret, config.jwt_access_expires_in as SignOptions);

//     const refreshToken = jwtUtils.createToken(jwtPayload, config.jwt_refresh_secret, config.jwt_refresh_expires_in as SignOptions);

//     return { accessToken, refreshToken };
// };

// const refreshToken = async (refreshToken: string) => {
//   // const verifiedRefreshToken = jwtUtils.verifyToken(refreshToken, config.jwt_refresh_secret as string);
//   // if (!verifiedRefreshToken.success)
//   //     throw new Error(verifiedRefreshToken.error);
//   // const { id } = verifiedRefreshToken.data as JwtPayload;
//   // const user = await prisma.user.findUniqueOrThrow({ where: { id } });
//   // if (user.status === ActiveStatus.BANNED)
//   //     throw new Error("Your account is banned. Please contact support.");
//   // const jwtPayload = {
//   //     id: user.id,
//   //     name: user.name,
//   //     email: user.email,
//   //     role: user.role
//   // };
//   // const accessToken = jwtUtils.createToken(jwtPayload, config.jwt_access_secret, config.jwt_access_expires_in as SignOptions);
//   // return { accessToken };
// };

const clearRecords = async (applicationId: string) => {
  if (!applicationId)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Invalid token. Please start the account opening process from the beginning",
    );

  const prevRecord = await prisma.application.findUniqueOrThrow({
    where: { id: applicationId },
  });

  if (!prevRecord)
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Your application could not found! Please start the account opening process from the beginning",
    );

  await prisma.application.delete({
    where: { id: applicationId },
  });

  return null;
};

export const authService = {
  // refreshToken,
  clearRecords,
};
