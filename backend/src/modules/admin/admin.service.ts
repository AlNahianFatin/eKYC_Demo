import { prisma } from "../../lib/prisma";
import type {
  AccountType,
  Gender,
  MailingAddress,
  MaritalStatus,
  Nationality,
  OwnershipType,
  Product,
  Profession,
  ProfessionType,
  Religion,
  ResidentialStatus,
  TransactionPlan,
} from "../../../generated/prisma/client";
import type { ILoginUserPayload } from "./admin.interface";
import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { jwtUtils } from "../../utils/jwt";
import config from "../../config";
import type { SignOptions } from "jsonwebtoken";
import bcrypt from "bcryptjs";

const adminLogin = async (payload: ILoginUserPayload) => {
  const { password } = payload;
  const email = payload.email.trim().toLowerCase();

  const user = await prisma.admin.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User Not Found");
  }

  const isPasswordMatched = await bcrypt.compare(
    password,
    user.password as string,
  );

  if (!isPasswordMatched) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid credentials");
  }

  const jwtPayload = {
    adminId: user.id,
  };

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret,
    config.jwt_access_expires_in as SignOptions,
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_refresh_secret,
    config.jwt_refresh_expires_in as SignOptions,
  );

  return {
    accessToken,
    refreshToken,
  };
};

const approveApplication = async (adminId: string, applicationId: string) => {
  const admin = await prisma.admin.findUnique({
    where: {
      id: adminId,
    },
  });

  if (!admin)
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "You are not authorized to approve applications",
    );

  if (!applicationId)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please select an application to approve",
    );

  const application = await prisma.application.findUnique({
    where: {
      id: applicationId,
    },
    include: { nominee: true },
  });

  if (!application)
    throw new AppError(
      httpStatus.NOT_FOUND,
      "The application could not be found!",
    );

  if (!application.nominee)
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "The Applicant has not selected his/her nominee yet!",
    );

  if (application?.termsAccepted !== true)
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "The Applicant has not completed/accepted the terms and conditions yet!",
    );

  const result = await prisma.$transaction(async (tx) => {
    const account = await tx.account.create({
      data: {
        nameEn: application.nameEn as string,
        nameBn: application.nameBn as string,
        dateOfBirth: application.dateOfBirth as Date,
        fatherName: application.fatherName as string,
        motherName: application.motherName as string,
        photo: application.photo as string,
        contactNumber: application.contactNumber,
        contactNumberVerified: application.contactNumberVerified,

        nidPresentAddress: application.nidPresentAddress as string,

        nidPermanentAddress: application.nidPermanentAddress as string,
        nidCountry: application.nidCountry as string,

        frontNidImage: application.frontNidImage as string,
        frontNidImagePublicId: application.frontNidImagePublicId as string,
        backNidImage: application.backNidImage as string,
        backNidImagePublicId: application.backNidImagePublicId as string,
        ocrText: application.ocrText as string,
        mockApiResponse: application.mockApiResponse as string,

        maritalStatus: application.maritalStatus as MaritalStatus,
        spouseName: application.spouseName as string,
        gender: application.gender as Gender,
        religion: application.religion as Religion,
        email: application.email as string,
        profession: application.profession as Profession,
        professionType: application.professionType as ProfessionType,
        organizationName: application.organizationName as string,
        sourceOfFund: application.sourceOfFund as string,
        // biome-ignore lint/style/noNonNullAssertion: <df>
        monthlyIncome: application.monthlyIncome!,
        nationality: application.nationality as Nationality,
        residentialStatus: application.residentialStatus as ResidentialStatus,

        accountType: application.accountType as AccountType,
        transactionPlan: application.transactionPlan as TransactionPlan,
        ownershipType: application.ownershipType as OwnershipType,
        branchId: application.branchId as number,

        currency: application.currency as string,
        product: application.product as Product,

        presentAddress: application.presentAddress as string,
        presentCountry: application.presentCountry as string,
        presentDivision: application.presentDivision as string,
        presentDistrict: application.presentDistrict as string,
        presentSubDistrict: application.presentSubDistrict as string,
        presentPostOffice: application.presentPostOffice as string,
        presentPostalCode: application.presentPostalCode as number,

        permanentAddress: application.permanentAddress as string,
        permanentCountry: application.permanentCountry as string,
        permanentDivision: application.permanentDivision as string,
        permanentDistrict: application.permanentDistrict as string,
        permanentSubDistrict: application.permanentSubDistrict as string,
        permanentPostOffice: application.permanentPostOffice as string,
        permanentPostalCode: application.permanentPostalCode as number,

        mailingAddress: application.mailingAddress as MailingAddress,

        services: application.services as string,
        debitCardName: application.debitCardName as string,
        usaCitizen: application.usaCitizen as boolean,
        beenInPublicFunctions: application.beenInPublicFunctions as boolean,
        beenHighOfficial: application.beenHighOfficial as boolean,
        relativeInPublicFunctions:
          application.relativeInPublicFunctions as boolean,
        relativeHighOfficial: application.relativeHighOfficial as boolean,

        signatureImage: application.signatureImage as string,
        signatureImagePublicId: application.signatureImagePublicId as string,

        termsAccepted: application.termsAccepted,

        nationalId: application.nationalId as string,

        nomineeId: application.nominee?.id as number,
      },
    });

    const prevApplicationIds = await tx.application.findMany({
      where: {
        id: { not: applicationId },
        nationalId: application.nationalId,
        parentAccount: null,
      },
      select: {
        id: true,
      },
    });

    const validIds = prevApplicationIds
      .filter(Boolean)
      .map((app) => (typeof app === "object" ? app.id : app));

    if (validIds.length > 0) {
      await tx.application.updateMany({
        where: {
          id: { in: validIds },
        },
        data: {
          parentId: account.id,
        },
      });
    }

    await tx.application.delete({
      where: {
        id: applicationId,
      },
    });

    return account;
  });

  return result;
};

export const adminService = {
  adminLogin,
  approveApplication,
};
