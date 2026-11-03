import { contactNumberService } from "./contactNumber.service";
import httpStatus from "http-status";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";

async function AddContactNumber(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const contactNumber = req.body?.contactNumber as string;

    if (!contactNumber)
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please provide a contact number first",
      );

    const result = await contactNumberService.AddContactNumber(contactNumber);

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "none",
      maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
    });
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "none",
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    });

    res.status(httpStatus.OK).json({
      success: true,
      message: "Contact number added successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export const contactNumberController = {
  AddContactNumber,
};
