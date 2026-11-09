"use server";

import config from "@/config";
import { ClearCookies } from "@/service/clearCookies";
import { isAccessTokenExist } from "@/service/refreshToken";
import { verifyToken } from "@/utils/jwt";
import { redirect } from "next/navigation";

type ProductSelectionResponse = {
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

export const ProductSelectionAction = async (
    // contactNumber: string,
    formData: FormData,
): Promise<ProductSelectionResponse> => {
    const accountType = formData.get("accountType")?.toString().trim();
    const transactionPlan = formData.get("transactionPlan")?.toString().trim();
    const ownershipType = formData.get("ownershipType")?.toString().trim();
    const branchId = formData.get("branchId")?.toString().trim();
    const currency = formData.get("currency")?.toString().trim();
    const product = formData.get("product")?.toString().trim();

    if (!accountType)
        throw new Error("Please select an account type");

    if (!transactionPlan)
        throw new Error("Please select a transaction plan");

    if (!ownershipType)
        throw new Error("Please select an ownership type");

    if (!branchId)
        throw new Error("Please select your preferred branch");

    if (!currency)
        throw new Error("Please select the currency");

    if (!product)
        throw new Error("Please select a product based on account type");

    const payload = {
        accountType,
        transactionPlan,
        ownershipType,
        branchId,
        currency,
        product,
    };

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

    const res = await fetch(`${BACKEND_URL}/application/selectProduct`, {
        method: "POST",
        headers: {
            Cookie: `accessToken=${accessToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
    });

    const result = (await res.json().catch(() => null)) as ProductSelectionResponse;

    if (!res.ok || !result.success || !result.data) {
        throw new Error(result?.message || "Failed to add selected product");
    }

    return result;
};
