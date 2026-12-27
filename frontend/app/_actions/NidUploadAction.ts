"use server";

import httpStatus from "http-status";
import { isAccessTokenExist } from "@/service/refreshToken";
import { redirect } from "next/navigation";
import { ClearCookies } from "@/service/clearCookies";
import { verifyToken } from "@/utils/jwt";
import config, { NodeEnvTypes } from "@/config";
import type { CustomCode } from "@/types/Response.type";
import { cookies } from "next/headers";

type Address = {
  house: string;
  road: string;
  postOffice: string;
  district: string;
  country: string;
};

type NidUploadResponse = {
  success: boolean;
  statusCode: number;
  customCode?: CustomCode;
  message: string;
  data: {
    applicationId: string;
    stepsCompleted?: number;
    governmentResponse: {
      verified: boolean;
      status: string;
      source: string;
      person: {
        nameEn: string;
        dateOfBirth: string;
        photo: string;
        presentAddress: Address;
        permanentAddress: Address;
      };
    };
    accessToken: string;
    refreshToken: string;
  } | null;
};

const BACKEND_URL = (
  config.backend_url ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

type NidImagesResponse = {
  success: boolean;
  message?: string;
  data?: {
    frontNidImage?: string | null;
    backNidImage?: string | null;
  } | null;
};

export const getNidImagesAction = async (): Promise<NidImagesResponse> => {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    if (!accessToken) {
      return {
        success: false,
        message: "Your session has expired. Please restart from the start",
      };
    }

    const response = await fetch(`${BACKEND_URL}/application/getNidImages`, {
      method: "GET",
      headers: {
        Cookie: `accessToken=${accessToken}`,
      },
      cache: "no-store",
    });

    const result = (await response
      .json()
      .catch(() => null)) as NidImagesResponse | null;

    if (!response.ok || !result?.success || !result.data) {
      return {
        success: false,
        message:
          result?.message || "Failed to retrieve your application details.",
      };
    }

    return {
      success: true,
      message: result?.message,
      data: result?.data,
    };
  } catch (error) {
    console.error("getNidImagesAction error:", error);

    return {
      success: false,
      message: "Something went wrong while retrieving your NID images.",
    };
  }
};

function failure(message: string, statusCode = 500): NidUploadResponse {
  return {
    success: false,
    statusCode,
    message,
    data: null,
  };
}

function isFile(value: FormDataEntryValue | null): value is File {
  return typeof File !== "undefined" && value instanceof File;
}

function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Only JPG, JPEG, PNG, and WebP images are allowed.";
  }

  if (file.size === 0) {
    return "The selected image is empty.";
  }

  if (file.size > MAX_FILE_SIZE) {
    return "Image size must not exceed 5 MB.";
  }

  return null;
}

export const uploadNidImagesAction = async (
  formData: FormData,
): Promise<NidUploadResponse> => {
  const frontEntry = formData.get("frontImage");
  const backEntry = formData.get("backImage");

  const frontImage = isFile(frontEntry) ? frontEntry : null;
  const backImage = isFile(backEntry) ? backEntry : null;

  const frontImageUnchanged = formData.get("frontImageUnchanged") === "true";

  const backImageUnchanged = formData.get("backImageUnchanged") === "true";

  // Each side must have either a new file or a previously uploaded image.
  if (!frontImage && !frontImageUnchanged) {
    return failure("Please upload the front side of your NID card.", 400);
  }

  if (!backImage && !backImageUnchanged) {
    return failure("Please upload the back side of your NID card.", 400);
  }

  // Validate only files that are actually being uploaded.
  if (frontImage) {
    const frontError = validateImage(frontImage);

    if (frontError) {
      return failure(`Front image: ${frontError}`, 400);
    }
  }

  if (backImage) {
    const backError = validateImage(backImage);

    if (backError) {
      return failure(`Back image: ${backError}`, 400);
    }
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

  const payload = new FormData();

  if (frontImage) {
    payload.append("frontImage", frontImage);
  }

  if (backImage) {
    payload.append("backImage", backImage);
  }

  // These flags tell the backend to reuse the corresponding saved image.
  payload.append("frontImageUnchanged", String(frontImageUnchanged));

  payload.append("backImageUnchanged", String(backImageUnchanged));

  const res = await fetch(
    `${BACKEND_URL}/application/uploadNidImages`,
    // `${BACKEND_URL}/nid/upload/${encodeURIComponent(applicationId)}`,
    {
      method: "POST",
      headers: {
        Cookie: `accessToken=${accessToken}`,
      },
      body: payload,
      cache: "no-store",
    },
  );

  const result = (await res.json().catch(() => null)) as NidUploadResponse;

  if (!result || !result.success || !result.data) {
    if (res.status === httpStatus.NOT_FOUND) {
      redirect(
        "/create-account?notice=Your%20application%20could%20not%20be%20found!%20Please%20start%20the%20account%20opening%20process%20from%20the%20beginning",
      );
    }

    if (res.status === httpStatus.NOT_ACCEPTABLE) {
      const clearRecordRes = await fetch(`${BACKEND_URL}/auth/clearRecords`, {
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        method: "DELETE",
        cache: "no-store",
      });

      const clearRecordResult = await clearRecordRes.json().catch(() => null);

      if (
        !clearRecordResult ||
        !clearRecordResult.success ||
        !clearRecordResult.data
      ) {
        if (clearRecordRes.status === httpStatus.NOT_FOUND) {
          redirect(
            "/create-account?notice=Your%20application%20could%20not%20be%20found!%20Please%20start%20the%20account%20opening%20process%20from%20the%20beginning",
          );
        }

        await ClearCookies();

        redirect(
          "/?notice=NID%20record%20not%20found!%20You%20can%20not%20open%20an%20account%20with%20us",
        );
      }
    }

    return {
      success: false,
      message: result?.message || "Failed to upload NID images.",
    } as NidUploadResponse;
  }

  // sessionStorage.setItem("ekyc:nid-uploaded", "1");

  // sessionStorage.setItem("ekyc:nid-application-id", String(applicationId));

  return (
    result ?? failure("Failed to upload or verify your NID images.", res.status)
  );
};

export const continuePreviousApplicationAction = async (
  applicationId: string,
) => {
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

  const res = await fetch(
    `${BACKEND_URL}/application/continuePreviousApplication`,
    {
      method: "POST",
      headers: {
        Cookie: `accessToken=${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ applicationId }),
      cache: "no-store",
    },
  );

  const result = await res.json().catch(() => null);

  if (!result || !result.success || !result.data) {
    if (res.status === httpStatus.NOT_FOUND) {
      redirect(
        "/create-account?notice=Your%20application%20could%20not%20be%20found!%20Please%20start%20the%20account%20opening%20process%20from%20the%20beginning",
      );
    }

    if (res.status === httpStatus.NOT_ACCEPTABLE) {
      const clearRecordRes = await fetch(`${BACKEND_URL}/auth/clearRecords`, {
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        method: "DELETE",
        cache: "no-store",
      });

      const clearRecordResult = await clearRecordRes.json().catch(() => null);

      const result = await res.json().catch(() => null);

      if (
        !result?.success ||
        !result?.data?.accessToken ||
        !result?.data?.refreshToken
      ) {
        console.error("Continue application response is invalid:", {
          status: res.status,
          success: result?.success,
          hasAccessToken: Boolean(result?.data?.accessToken),
          hasRefreshToken: Boolean(result?.data?.refreshToken),
          message: result?.message,
        });

        return {
          success: false,
          message: result?.message || "Failed to authenticate application continuation.",
        }
      }

      if (
        !clearRecordResult ||
        !clearRecordResult.success ||
        !clearRecordResult.data
      ) {
        if (clearRecordRes.status === httpStatus.NOT_FOUND) {
          redirect(
            "/create-account?notice=Your%20application%20could%20not%20be%20found!%20Please%20start%20the%20account%20opening%20process%20from%20the%20beginning",
          );
        }

        await ClearCookies();

        redirect(
          "/?notice=NID%20record%20not%20found!%20You%20can%20not%20open%20an%20account%20with%20us",
        );
      }
    }

    return {
      success: false,
      message: result?.message || "Failed to authenticate application continuation.",
    } as NidUploadResponse;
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
