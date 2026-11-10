"use server";

import config, { NodeEnvTypes } from "@/config";
import { cookies } from "next/headers";

type ContactNumberResponse = {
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

export const submitContactNumberAction = async (
  contactNumber: string,
  // formData: FormData,
): Promise<ContactNumberResponse> => {
  if (!contactNumber) {
    throw new Error("A valid contact number is required");
  }

  const res = await fetch(`${BACKEND_URL}/application/addContactNumber`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contactNumber: contactNumber.trim(),
    }),
    cache: "no-store",
  });

  const result = (await res.json().catch(() => null)) as ContactNumberResponse;

  if (!res.ok || !result.success || !result.data) {
    throw new Error(result?.message || "Failed to add contact number");
  }

  const cookieStore = await cookies();

  const cookieOptions = {
    httpOnly: true,
    secure: config.node_env === NodeEnvTypes.PRODUCTION,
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
