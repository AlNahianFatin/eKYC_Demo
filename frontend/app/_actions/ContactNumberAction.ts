"use server";

import config, { NodeEnvTypes } from "@/config";
import { ClearCookies } from "@/service/clearCookies";
import { isAccessTokenExist } from "@/service/refreshToken";
import { verifyToken } from "@/utils/jwt";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type SubmitContactNumberResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    otp: string;
  } | null;
};

type VerifyContactNumberResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
};

type ResendOtpResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  data: {
    otp: string;
  } | null;
};

const BACKEND_URL = (
  config.backend_url ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export const submitContactNumberAction = async (
  contactNumber: string,
  // formData: FormData,
): Promise<SubmitContactNumberResponse> => {
  if (!contactNumber) {
    return {
      success: false,
      message: "A valid contact number is required",
    } as SubmitContactNumberResponse;
  }

  const res = await fetch(`${BACKEND_URL}/application/submitContactNumber`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contactNumber: contactNumber.trim(),
    }),
    cache: "no-store",
  });

  const result = (await res
    .json()
    .catch(() => null)) as SubmitContactNumberResponse;

  if (!res.ok || !result.success || !result.data)
    return {
      success: false,
      message: result?.message || "Failed to add contact number",
    } as SubmitContactNumberResponse;

  const cookieStore = await cookies();

  const cookieOptions = {
    httpOnly: true,
    secure: config.next_public_node_env === NodeEnvTypes.PRODUCTION,
    sameSite: "lax" as const,
    path: "/",
  };

  cookieStore.set("accessToken", result.data.accessToken, {
    ...cookieOptions,
    maxAge: 60 * 60 * 24,
  });

  cookieStore.set("refreshToken", result.data.refreshToken, {
    ...cookieOptions,
    maxAge: 60 * 60 * 24 * 7,
  });

  return result;
};

export const verifyContactNumberAction = async (
  otp: string,
  // formData: FormData,
): Promise<VerifyContactNumberResponse> => {
  if (!otp)
    return {
      success: false,
      message: "A valid otp is required",
    } as VerifyContactNumberResponse;

  const accessToken = await isAccessTokenExist();

  if (!accessToken || typeof accessToken !== "string") {
    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
    );
  }

  const tokenResult = verifyToken(accessToken);

  if (!tokenResult.success) {
    console.error("Authentication failed:", tokenResult.error);

    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
    );
  }

  const res = await fetch(`${BACKEND_URL}/application/verifyContactNumber`, {
    method: "POST",
    headers: {
      Cookie: `accessToken=${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      otp: otp.trim(),
    }),
    cache: "no-store",
  });

  const result = (await res
    .json()
    .catch(() => null)) as VerifyContactNumberResponse;

  if (!res.ok || !result.success)
    return {
      success: false,
      message: result?.message || "Failed to verify contact number",
    } as VerifyContactNumberResponse;

  return result;
};

export const resendOtpAction = async (): Promise<ResendOtpResponse> => {
  const accessToken = await isAccessTokenExist();

  if (!accessToken || typeof accessToken !== "string") {
    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
    );
  }

  const tokenResult = verifyToken(accessToken);

  if (!tokenResult.success) {
    console.error("Authentication failed:", tokenResult.error);

    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
    );
  }

  const res = await fetch(`${BACKEND_URL}/application/resendOtp`, {
    method: "POST",
    headers: {
      Cookie: `accessToken=${accessToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const result = (await res.json().catch(() => null)) as ResendOtpResponse;

  if (!res.ok || !result.success)
    return {
      success: false,
      message: result?.message || "Failed to resend OTP",
    } as ResendOtpResponse;

  return result;
};
