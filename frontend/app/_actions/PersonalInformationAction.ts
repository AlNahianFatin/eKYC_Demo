"use server";

import config, { NodeEnvTypes } from "@/config";
import { ClearCookies } from "@/service/clearCookies";
import { isAccessTokenExist } from "@/service/refreshToken";
import type { SubmitPersonalInformationPayload } from "@/types/PersonalInformation.type";
import { verifyToken } from "@/utils/jwt";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type NidResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  data: {
    nidNameEn: string;
    nidDateOfBirth: string;
    nidNumber: string;
    contactNumber: string;
  } | null;
};

type PersonalInformationResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  } | null;
};

const BACKEND_URL = (
  config.backend_url ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export const getNidPersonalInformationAction =
  async (): Promise<NidResponse> => {
    const accessToken = await isAccessTokenExist();

    if (!accessToken || typeof accessToken !== "string") {
      await ClearCookies();

      redirect(
        "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
      );
    }

    const tokenResult = verifyToken(accessToken);

    if (!tokenResult.success) {
      console.error(
        "Contact information addition authentication failed:",
        tokenResult.error,
      );

      await ClearCookies();

      redirect(
        "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
      );
    }

    const res = await fetch(
      `${BACKEND_URL.replace(/\/$/, "")}/application/getNidPersonalInformation`,
      {
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        next: {
          revalidate: 60 * 60 * 24,
          tags: ["user-nid-name-dateOfBirth"],
        },
      },
    );

    if (res.status !== 200) {
      return {
        success: false,
        message: `Failed to fetch personal information NID record. Status: ${res.status}`,
      } as NidResponse;
    }

    const result = (await res.json().catch(() => null)) as NidResponse;

    if (!res.ok || !result.success || !result.data) {
      return {
        success: false,
        message: result?.message || "Failed to add selected product",
      } as NidResponse;
    }

    return result;
  };

export const submitPersonalInformationAction = async (
  payload: SubmitPersonalInformationPayload,
): Promise<PersonalInformationResponse> => {
  const accessToken = await isAccessTokenExist();

  if (!accessToken || typeof accessToken !== "string") {
    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
    );
  }

  const tokenResult = verifyToken(accessToken);

  if (!tokenResult.success) {
    console.error(
      "Contact information addition authentication failed:",
      tokenResult.error,
    );

    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
    );
  }

  const res = await fetch(
    `${BACKEND_URL}/application/submitPersonalInformation`,
    {
      method: "POST",
      headers: {
        Cookie: `accessToken=${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    },
  );

  const result = (await res
    .json()
    .catch(() => null)) as PersonalInformationResponse;

  if (!res.ok || !result.success || !result.data) {
    return {
      success: false,
      message: result?.message || "Failed to submit personal information",
    } as PersonalInformationResponse;
  }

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
