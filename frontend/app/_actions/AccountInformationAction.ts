"use server";

import config from "@/config";
import { ClearCookies } from "@/service/clearCookies";
import { isAccessTokenExist } from "@/service/refreshToken";
import type { AccountInformationPayload } from "@/types/AccountInformation.type";
import { verifyToken } from "@/utils/jwt";
import { redirect } from "next/navigation";

type AccountInformationResponse = {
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

export const submitAccountInformationAction = async (
    payload: AccountInformationPayload,
): Promise<AccountInformationResponse> => {
    const accessToken = await isAccessTokenExist();

    if (!accessToken || typeof accessToken !== "string") {
        await ClearCookies();

        redirect(
            "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
        );
    }

    const tokenResult = verifyToken(accessToken);

    if (!tokenResult.success) {
        console.error("Account information addition authentication failed:", tokenResult.error);

        await ClearCookies();

        redirect(
            "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
        );
    }

    const res = await fetch(`${BACKEND_URL}/application/submitAccountInformation`, {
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
        .catch(() => null)) as AccountInformationResponse;

    if (!res.ok || !result.success || !result.data) {
        throw new Error(result?.message || "Failed to submit contact information");
    }

    return result;
};
