"use server";

import { cookies } from "next/headers";

type ContactNumberResponse = {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  } | null;
};

const BACKEND_URL = (
  process.env.BACKEND_URL || "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export const ContactNumberAction = async (
  contactNumber: string,
  // formData: FormData,
): Promise<ContactNumberResponse> => {
  if (!contactNumber) {
    throw new Error("A valid contact number is required");
  }

  const res = await fetch(`${BACKEND_URL}/contactNumber`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contactNumber,
    }),
    cache: "no-store",
  });

  const result = (await res.json().catch(() => null)) as ContactNumberResponse;

  if (!result || !result.success || !result.data) {
    throw new Error(result?.message || "Failed to add contact number");
  }

  const cookieStore = await cookies();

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

  return result;
};
