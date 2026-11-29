"use server";

import config, { NodeEnvTypes } from "@/config";
import { ClearCookies } from "@/service/clearCookies";
import { isAccessTokenExist } from "@/service/refreshToken";
import { NomineeInformationPayload } from "@/types/NomineeInformation.type";
import { verifyToken } from "@/utils/jwt";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type SubmitNomineeInformationResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  // biome-ignore lint/suspicious/noExplicitAny: <afc>
  data: any;
};

const BACKEND_URL = (
  config.backend_url ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export const submitNomineeInformationAction = async (
  // contactNumber: string,
  payload: FormData,
): Promise<SubmitNomineeInformationResponse> => {
  if (!payload) {
    throw new Error("Please fill up all the required fields first!");
  }
  const accessToken = await isAccessTokenExist();

  if (!accessToken || typeof accessToken !== "string") {
    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
    );
  }

  const tokenResult = verifyToken(accessToken);

  if (!tokenResult.success) {
    console.error("NID upload authentication failed:", tokenResult.error);

    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
    );
  }

  const res = await fetch(
    `${BACKEND_URL}/application/submitNomineeInformation`,
    {
      method: "POST",
      headers: {
        Cookie: `accessToken=${accessToken}`,
        // "Content-Type": "application/json",
      },
      body: payload,
      cache: "no-store",
    },
  );

  const result = (await res
    .json()
    .catch(() => null)) as SubmitNomineeInformationResponse;

  if (!res.ok || !result.success || !result.data)
    throw new Error(result?.message || "Failed to submit nominee information");

  return result;
};

// export const verifyContactNumberAction = async (
//   otp: string,
//   // formData: FormData,
// ): Promise<VerifyContactNumberResponse> => {
//   if (!otp)
//     throw new Error("A valid otp is required");

//   const accessToken = await isAccessTokenExist();

//   if (!accessToken || typeof accessToken !== "string") {
//     await ClearCookies();

//     redirect(
//       "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
//     );
//   }

//   const tokenResult = verifyToken(accessToken);

//   if (!tokenResult.success) {
//     console.error("Authentication failed:", tokenResult.error);

//     await ClearCookies();

//     redirect(
//       "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
//     );
//   }

//   const res = await fetch(`${BACKEND_URL}/application/verifyContactNumber`, {
//     method: "POST",
//     headers: {
//       Cookie: `accessToken=${accessToken}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       otp: otp.trim(),
//     }),
//     cache: "no-store",
//   });

//   const result = (await res.json().catch(() => null)) as VerifyContactNumberResponse;

//   if (!res.ok || !result.success)
//     throw new Error(result?.message || "Failed to verify contact number");

//   return result;
// };

// export const resendOtpAction = async (): Promise<ResendOtpResponse> => {
//   const accessToken = await isAccessTokenExist();

//   if (!accessToken || typeof accessToken !== "string") {
//     await ClearCookies();

//     redirect(
//       "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
//     );
//   }

//   const tokenResult = verifyToken(accessToken);

//   if (!tokenResult.success) {
//     console.error("Authentication failed:", tokenResult.error);

//     await ClearCookies();

//     redirect(
//       "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
//     );
//   }

//   const res = await fetch(`${BACKEND_URL}/application/resendOtp`, {
//     method: "POST",
//     headers: {
//       Cookie: `accessToken=${accessToken}`,
//       "Content-Type": "application/json",
//     },
//     cache: "no-store",
//   });

//   const result = (await res.json().catch(() => null)) as ResendOtpResponse;

//   if (!res.ok || !result.success)
//     throw new Error(result?.message || "Failed to resend OTP");

//   return result;
// };
