"use server";

import config from "@/config";
import { ClearCookies } from "@/service/clearCookies";
import { isAccessTokenExist } from "@/service/refreshToken";
import type { Branch } from "@/types/Branch.type";
import { verifyToken } from "@/utils/jwt";
import { redirect } from "next/navigation";

export type BranchesResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  data: Branch[] | null;
};

type ProductSelectionResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  } | null;
};

type ProductSelectionPayload = {
  accountType: string;
  transactionPlan: string;
  ownershipType: string;
  branchId: number;
  currency: string;
  product: string;
};

const BACKEND_URL = (
  config.backend_url ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export const getAllBranches = async (): Promise<BranchesResponse> => {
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

  const res = await fetch(`${BACKEND_URL.replace(/\/$/, "")}/branch`, {
    headers: {
      Cookie: `accessToken=${accessToken}`,
    },
    next: {
      revalidate: 60 * 60 * 24,
      tags: ["branches"],
    },
  });

  if (res.status !== 200) {
    return {
      success: false,
      message: `Failed to fetch branches. Status: ${res.status}`,
    } as BranchesResponse;
  }

  const result = (await res.json().catch(() => null)) as BranchesResponse;

  if (!res.ok || !result.success || !result.data) {
    return {
      success: false,
      message: result?.message || "Failed to get the branch data",
    } as BranchesResponse;

  }

  return result;
};

export const submitProductSelectionAction = async (
  payload: ProductSelectionPayload,
): Promise<ProductSelectionResponse> => {
  if (!payload.accountType) {
    return {
      success: false,
      message: "Please select an account type",
    } as ProductSelectionResponse;
  }

  if (!payload.transactionPlan) {
    return {
      success: false,
      message: "Please select a transaction plan",
    } as ProductSelectionResponse;
  }

  if (!payload.ownershipType) {
    return {
      success: false,
      message: "Please select an ownership type",
    } as ProductSelectionResponse;
  }

  if (!payload.branchId) {
    return {
      success: false,
      message: "Please select your preferred branch",
    } as ProductSelectionResponse;
  }

  if (!payload.currency) {
    return {
      success: false,
      message: "Please select the currency",
    } as ProductSelectionResponse;
  }

  if (!payload.product) {
    return {
      success: false,
      message: "Please select a product based on account type",
    } as ProductSelectionResponse;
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
    console.error(
      "Product selection authentication failed:",
      tokenResult.error,
    );

    await ClearCookies();

    redirect(
      "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
    );
  }

  const res = await fetch(`${BACKEND_URL}/application/selectProduct`, {
    method: "POST",
    headers: {
      Cookie: `accessToken=${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const result = (await res
    .json()
    .catch(() => null)) as ProductSelectionResponse;

  if (!res.ok || !result.success || !result.data) {
    return {
      success: false,
      message: result?.message || "Failed to add selected product",
    } as ProductSelectionResponse;
  }

  return result;
};
