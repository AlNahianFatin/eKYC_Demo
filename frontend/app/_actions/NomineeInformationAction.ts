"use server";

import config from "@/config";
import { ClearCookies } from "@/service/clearCookies";
import { isAccessTokenExist } from "@/service/refreshToken";
import { verifyToken } from "@/utils/jwt";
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
    return {
      success: false,
      message: "Please fill up all the required fields first!",
    } as SubmitNomineeInformationResponse;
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
    return {
      success: false,
      message: result?.message || "Failed to submit nominee information",
    } as SubmitNomineeInformationResponse;

  return result;
};
