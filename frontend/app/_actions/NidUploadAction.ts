"use server";

import httpStatus from "http-status";
import { isAccessTokenExist } from "@/service/refreshToken";
import { redirect } from "next/navigation";
import { ClearCookies } from "@/service/clearCookies";
import { verifyToken } from "@/utils/jwt";
import config from "@/config";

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
  message: string;
  data: {
    applicationId: string;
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
  // applicationId: string,
  formData: FormData,
): Promise<NidUploadResponse> => {
  const frontImage = formData.get("frontImage");
  const backImage = formData.get("backImage");

  if (!isFile(frontImage) || !isFile(backImage)) {
    return failure("Please upload both sides of your NID card.", 400);
  }

  const frontError = validateImage(frontImage);
  const backError = validateImage(backImage);

  if (frontError || backError) {
    return failure(frontError || backError || "Invalid image.", 400);
  }

  const payload = new FormData();
  payload.append("frontImage", frontImage);
  payload.append("backImage", backImage);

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

    throw new Error(result?.message || "Failed to upload NID images.");
  }

  // sessionStorage.setItem("ekyc:nid-uploaded", "1");

  // sessionStorage.setItem("ekyc:nid-application-id", String(applicationId));

  return result;
};
