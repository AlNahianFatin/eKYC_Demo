"use server";

import { cookies } from "next/headers";
import { isAccessTokenExist } from "@/service/refreshToken";
// import { toast } from "sonner";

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
  process.env.BACKEND_URL || "http://localhost:5000/api/v1"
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

export const NidUploadAction = async (
  number: string,
  formData: FormData,
): Promise<NidUploadResponse> => {
  if (!number?.trim()) {
    return failure("A valid phone number is required.", 400);
  }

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

  const res = await fetch(
    `${BACKEND_URL}/nid/upload/${encodeURIComponent(number)}`,
    {
      method: "POST",
      body: payload,
      cache: "no-store",
    },
  );

  const result = (await res.json().catch(() => null)) as NidUploadResponse;

  if (!result.success || !result || !result.data) {
    throw new Error(result?.message || "Failed to upload NID images.");
  }

  const cookieStore = await cookies();

  const applicationId = result?.data?.applicationId ?? null;

  if (!applicationId) {
    throw new Error(
      "Upload succeeded, but the server did not return the expected identifiers. Check the backend response.",
    );
  }

  cookieStore.set("accessToken", result.data.accessToken, {
    httpOnly: true,
    maxAge: 60 * 60 * 24,
    sameSite: "lax",
  });

  cookieStore.set("refreshToken", result.data.refreshToken, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7,
    sameSite: "lax",
  });

  // sessionStorage.setItem("ekyc:nid-uploaded", "1");

  // sessionStorage.setItem("ekyc:nid-application-id", String(applicationId));

  return result;
};
