"use server";

import { cookies } from "next/headers";
import type { Application } from "@/types/Application.type";
import type { TResponseData } from "@/types/Response.type";
import { ClearCookies } from "@/service/clearCookies";

const BACKEND_URL = (
  process.env.BACKEND_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export interface ApplicationActionResult {
  success: boolean;
  message: string;
  data?: Application;
}

export async function getMyApplicationDataAction(): Promise<ApplicationActionResult> {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    if (!accessToken) {
      return {
        success: false,
        message: "Your session has expired. Please restart from the start.",
      };
    }

    const response = await fetch(
      `${BACKEND_URL}/application/getMyApplicationData`,
      {
        method: "GET",
        headers: {
          Cookie: `accessToken=${accessToken}`,
        },
        cache: "no-store",
      },
    );

    // biome-ignore lint/suspicious/noExplicitAny: <r>
    const result: TResponseData<any> | null = await response
      .json()
      .catch(() => null);

    if (!response.ok || !result?.success || !result.data) {
      return {
        success: false,
        message:
          result?.message || "Failed to retrieve your application details.",
      };
    }

    return {
      success: true,
      message: result.message,
      data: result.data,
    };
  } catch (error) {
    console.error("getMyApplicationDataAction error:", error);

    return {
      success: false,
      message: "Something went wrong while retrieving your application.",
    };
  }
}

export async function confirmMyApplicationAction(payload: {
  termsAccepted: boolean;
}): Promise<{ success: boolean; message: string }> {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    if (!accessToken) {
      return {
        success: false,
        message: "Your session has expired. Please restart from the start",
      };
    }

    const response = await fetch(
      `${BACKEND_URL}/application/confirmMyApplication`,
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

    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.success) {
      return {
        success: false,
        message: result?.message || "Failed to confirm your application.",
      };
    }

    // await ClearCookies();

    return {
      success: true,
      message: result.message || "Application confirmed successfully.",
    };
  } catch (error) {
    console.error("confirmMyApplicationAction error:", error);

    return {
      success: false,
      message: "Something went wrong while confirming your application.",
    };
  }
}
